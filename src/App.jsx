import React from 'react';
import PokemonSearch from './components/PokemonSearch';

function App() {
  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      fontFamily: 'sans-serif',
      textAlign: 'center',
      backgroundImage: 'url("/fondo-pokemon.jpg")',
      backgroundSize: 'cover',
      minHeight: '100vh',
      padding: '20px',
    }}>
      <h1>Pokédex React</h1>
      <PokemonSearch />
    </div>
  );
}

export default App;
