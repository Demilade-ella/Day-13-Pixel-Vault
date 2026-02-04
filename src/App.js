import React, { useState } from 'react';
import Terminal from './components/Terminal';
import Gallery from './components/Gallery';
import './App.css';

function App() {
  const [view, setView] = useState('terminal')

  return (
    <div className="App">
      {view === 'terminal' ? (
        <Terminal onLaunchGallery={() => setView('gallery')} />
      ) : (
        <Gallery onBack={() => setView('terminal')} />
      )}
    </div>
  );
}

export default App;
