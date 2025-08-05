import React, { useState, useRef, useEffect } from 'react';
import PokemonCard from './PokemonCard';

function PokemonSearch() {
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pokemon, setPokemon] = useState(null);
  const [allPokemonNames, setAllPokemonNames] = useState([]); // To store all fetched Pokemon names
  const [filteredSuggestions, setFilteredSuggestions] = useState([]); // Suggestions based on query
  const [showSuggestions, setShowSuggestions] = useState(false); // Control visibility of suggestions
  const [dropdownClicked, setDropdownClicked] = useState(false); // Control if dropdown arrow was clicked
  const [suggestionStartIndex, setSuggestionStartIndex] = useState(0); // New state for starting index
  const inputRef = useRef();
  const suggestionsRef = useRef(); // Ref for the suggestions container

  // Fetch all Pokémon names when the component mounts
  useEffect(() => {
    const fetchAllPokemonNames = async () => {
      try {
        // Fetch a large number of Pokémon names. Adjust limit if needed for more comprehensive suggestions.
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=10000');
        if (!response.ok) throw new Error('Error al cargar la lista de Pokémon');
        const data = await response.json();
        setAllPokemonNames(data.results.map(p => p.name));
      } catch (err) {
        console.error("Error fetching all Pokémon names:", err);
      }
    };
    fetchAllPokemonNames();

    // Event listener to hide suggestions when clicking outside
    const handleClickOutside = (event) => {
      if (inputRef.current && !inputRef.current.contains(event.target) &&
          suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Effect to manage suggestions based on query, focus, and suggestionStartIndex
  useEffect(() => {
    if (query.length > 0) {
      const lowerCaseQuery = query.toLowerCase();
      const newFilteredSuggestions = allPokemonNames.filter(name =>
        name.startsWith(lowerCaseQuery)
      ).slice(0, 20); // Always show max 20 filtered suggestions
      setFilteredSuggestions(newFilteredSuggestions);
      // No need to set showSuggestions here, handled by onFocus/onInput and click outside
    } else {
      // If query is empty, show 20 suggestions starting from suggestionStartIndex
      const endIndex = Math.min(suggestionStartIndex + 20, allPokemonNames.length);
      setFilteredSuggestions(allPokemonNames.slice(suggestionStartIndex, endIndex));
    }
  }, [query, allPokemonNames, suggestionStartIndex]);


  const fetchPokemon = async (nombre) => {
    const searchName = nombre || query;
    if (!searchName) {
      setError('Por favor, ingresa un nombre de Pokémon.');
      setPokemon(null);
      return;
    }
    setLoading(true);
    setError('');
    setPokemon(null); // Clear previous Pokémon data

    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${searchName.toLowerCase()}`);
      if (!response.ok) throw new Error('Pokémon no encontrado');
      const data = await response.json();

      const pokemonTransformado = {
        nombre: data.name,
        identificacion: data.id,
        imagen: data.sprites.other['official-artwork'].front_default,
        tipo: {
          nombre: data.types[0]?.type?.name || '',
        },
        altura: data.height,
        peso: data.weight,
        experiencia_base: data.base_experience,
        habilidades: data.abilities.map((h) => ({
          nombre: h.ability.name,
          esta_oculto: h.is_hidden,
          ranura: h.slot,
        })),
        objetos: data.held_items.map((item) => ({
          nombre: item.item.name,
        })),
        movimientos: data.moves.map((m) => ({
          nombre: m.move.name,
        })),
        sonidos: {
          ultimo: data.cries?.latest || '',
        },
        estadisticas: data.stats.map(stat => ({
          nombre: stat.stat.name,
          valor: stat.base_stat,
        })),
      };

      setPokemon(pokemonTransformado);
      setError('');
    } catch (err) {
      setError(err.message);
      setPokemon(null);
    }
    setLoading(false);
    setShowSuggestions(false); // Hide suggestions after search
  };

  // Buscar con Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      fetchPokemon();
    }
  };

  // Cuando se hace clic en un sugerido
  const handleSuggestionClick = (nombre) => {
    setQuery(nombre);
    fetchPokemon(nombre);
    inputRef.current.focus();
    setShowSuggestions(false); // Hide suggestions immediately after click

    // Find the index of the selected Pokémon
    const selectedIndex = allPokemonNames.indexOf(nombre);
    if (selectedIndex !== -1) {
      // Set the new start index for suggestions
      setSuggestionStartIndex(selectedIndex);
    }
  };

  // Function to load the next 20 suggestions when query is empty
  const loadNextSuggestions = () => {
    const newStartIndex = suggestionStartIndex + 20;
    if (newStartIndex < allPokemonNames.length) {
      setSuggestionStartIndex(newStartIndex);
    } else {
      // If we reach the end, optionally loop back to the beginning
      setSuggestionStartIndex(0);
    }
  };

  // Function to load the previous 20 suggestions when query is empty
  const loadPrevSuggestions = () => {
    const newStartIndex = Math.max(0, suggestionStartIndex - 20);
    setSuggestionStartIndex(newStartIndex);
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div className="search-bar-container" role="search" style={{ display: 'flex', alignItems: 'center', position: 'relative', width: '100%' }}>
        <span className="search-icon" aria-label="Buscar"></span>
        <input
          ref={inputRef}
          className="search-input"
          type="text"
          placeholder="Ejemplo: Pikachu"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setSuggestionStartIndex(0); // Reset start index when user types
            setShowSuggestions(true);
            setDropdownClicked(false);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setShowSuggestions(true);
            setDropdownClicked(false);
            if (query.length === 0) {
              const endIndex = Math.min(suggestionStartIndex + 20, allPokemonNames.length);
              setFilteredSuggestions(allPokemonNames.slice(suggestionStartIndex, endIndex));
            }
          }}
          aria-label="Buscar Pokémon"
          autoComplete="off"
          style={{ flex: 1, minWidth: 0 }}
        />
        {/* Flecha dropdown */}
        <button
          type="button"
          aria-label="Mostrar opciones"
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            marginLeft: '-36px',
            zIndex: 11,
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            outline: 'none',
          }}
          tabIndex={-1}
          onClick={() => {
            setShowSuggestions(s => !s);
            setDropdownClicked(true);
            if (query.length === 0) {
              const endIndex = Math.min(suggestionStartIndex + 20, allPokemonNames.length);
              setFilteredSuggestions(allPokemonNames.slice(suggestionStartIndex, endIndex));
            }
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 8L10 13L15 8" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button
          className="search-button"
          onClick={() => fetchPokemon()}
          aria-label="Buscar"
          disabled={loading}
          style={{ marginLeft: '8px' }}
        >
          {loading ? <span className="spinner"></span> : <>Buscar</>}
        </button>
      </div>


      {/* Sugerencias tipo dropdown con scroll y organizadas */}
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div
          className="suggestions-dropdown"
          ref={suggestionsRef}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '56px',
            zIndex: 10,
            background: 'rgba(255,255,255,0.85)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            width: '100%',
            maxWidth: '500px',
            margin: '0 auto',
            maxHeight: '220px',
            overflowY: 'auto',
            border: '1px solid #ccc',
            borderRadius: '12px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
            display: 'flex',
            flexDirection: 'column',
            padding: 0,
            transition: 'background 0.2s, box-shadow 0.2s',
          }}
        >
          {filteredSuggestions.map((nombre, idx) => (
            <div
              key={nombre}
              className="suggestion-item"
              style={{
                padding: '12px 20px',
                cursor: 'pointer',
                borderBottom: idx === filteredSuggestions.length - 1 ? 'none' : '1px solid #f0f0f0',
                background: 'white',
                fontSize: '1.08rem',
                textAlign: 'left',
                transition: 'background 0.2s',
                fontFamily: 'inherit',
              }}
              onMouseDown={() => handleSuggestionClick(nombre)}
              onMouseOver={e => e.currentTarget.style.background = '#f5f7fa'}
              onMouseOut={e => e.currentTarget.style.background = 'white'}
            >
              {nombre.charAt(0).toUpperCase() + nombre.slice(1)}
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="error-message">
          <span role="img" aria-label="error">❌</span>
          {error}
        </div>
      )}

      {/* Mostrar la tarjeta si hay Pokémon encontrado */}
      {pokemon && <PokemonCard pokemon={pokemon} />}
    </div>
  );
}

export default PokemonSearch;