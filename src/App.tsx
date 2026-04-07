import { useState, useEffect } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { SearchForm } from "./components/search/SearchForm";
import { ResultsList } from "./components/results/ResultsList";
import { HistoryDrawer } from "./components/history/HistoryDrawer";
import { platforms } from "./data/platforms";
import { SearchResult } from "./types";
import { auth, db, onAuthStateChanged, User, collection, addDoc, query, orderBy, limit, onSnapshot, setDoc, doc, Timestamp, handleFirestoreError, OperationType } from "./lib/firebase";

export default function App() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [history, setHistory] = useState<{id?: string, username: string, timestamp: number, matches: number}[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Initialize results and handle Auth
  useEffect(() => {
    const initialResults: SearchResult[] = platforms.map(p => ({
      name: p.name,
      url: p.url,
      status: 'not_found',
      category: p.category
    }));
    setResults(initialResults);

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);

      if (currentUser) {
        // Sync user profile to Firestore
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            createdAt: Timestamp.now()
          }, { merge: true });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
        }
      } else {
        // Clear history when logged out
        setHistory([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Listen for history changes in Firestore
  useEffect(() => {
    if (!user) return;

    const historyRef = collection(db, 'users', user.uid, 'history');
    const q = query(historyRef, orderBy('timestamp', 'desc'), limit(50));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const historyData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as any[];
      setHistory(historyData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/history`);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSearch = async (username: string) => {
    if (!username.trim()) return;
    setIsSearching(true);
    
    const searchingResults: SearchResult[] = platforms.map(p => ({
      name: p.name,
      url: p.url.replace("{username}", username),
      status: 'searching',
      category: p.category
    }));
    
    setResults(searchingResults);

    let foundCount = 0;
    const searchPromises = platforms.map(async (platform, index) => {
      const url = platform.url.replace("{username}", username);
      
      try {
        await fetch(url, { 
          method: "GET", 
          mode: "no-cors",
          cache: 'no-cache'
        });
        
        foundCount++;
        setResults(prev => {
          const newResults = [...prev];
          newResults[index] = { ...newResults[index], status: 'found' };
          return newResults;
        });
      } catch (error) {
        setResults(prev => {
          const newResults = [...prev];
          newResults[index] = { ...newResults[index], status: 'not_found' };
          return newResults;
        });
      }
    });

    await Promise.all(searchPromises);
    setIsSearching(false);

    // Save to Firestore if user is logged in
    if (user) {
      const historyRef = collection(db, 'users', user.uid, 'history');
      try {
        await addDoc(historyRef, {
          userId: user.uid,
          username,
          timestamp: Date.now(),
          matches: foundCount
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/history`);
      }
    }
  };

  return (
    <MainLayout onOpenHistory={() => setIsHistoryOpen(true)} user={user}>
      <div className="text-center space-y-6 mb-16">
        <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase">
          Stalker
        </h2>
        <div className="h-1 w-12 bg-white mx-auto" />
        <p className="text-zinc-500 max-w-md mx-auto text-sm font-medium leading-relaxed uppercase tracking-widest">
          Digital Identity Tracking & OSINT Intelligence
        </p>
      </div>
      
      <div className="space-y-12">
        <SearchForm onSearch={handleSearch} isLoading={isSearching} />
        <ResultsList results={results} />
      </div>

      <HistoryDrawer 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        history={history}
        onSelect={(username) => {
          handleSearch(username);
          setIsHistoryOpen(false);
        }}
        onClear={() => {}} // History clearing is handled differently with Firestore
        isLoggedIn={!!user}
      />
    </MainLayout>
  );
}
