import React from 'react';

const PokemonCard = ({ pokemon }) => {
  return (
    
    <div className="card" style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '10px' }}>
     
     <div className="pokemon-image-box">
      <img
        src={pokemon.imagen}
        alt={pokemon.nombre}
        style={{ width: '300px', height: '200px', objectFit: 'contain', display: 'block', margin: '0 auto 20px auto' }}
      />
      </div>

      <h2 className="pixel-font">{pokemon.nombre.toUpperCase()} #{pokemon.identificacion}</h2>
      <p>
        <strong>Tipo:</strong>
        <span className="tipo-badge">{pokemon.tipo.nombre}</span>
      </p>
      <p><strong>Altura:</strong> {pokemon.altura}</p>
      <p><strong>Peso:</strong> {pokemon.peso}</p>
      <p><strong>Experiencia Base:</strong> {pokemon.experiencia_base}</p>


      {/* Estadísticas con barras */}
      <h3>Estadísticas:</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
        {pokemon.estadisticas && pokemon.estadisticas.map((stat, idx) => {
          // Iconos opcionales para cada stat
          const statIcons = {
            'hp': '❤️',
            'attack': '⚔️',
            'defense': '🛡️',
            'special-attack': '💥',
            'special-defense': '🛡️',
            'speed': '🏃',
          };
          // Máximo visual para la barra (puedes ajustar a 150 si quieres más largo)
          const maxStat = 120;
          return (
            <div key={stat.nombre} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 28, textAlign: 'center', fontSize: 20 }}>
                {statIcons[stat.nombre] || ''}
              </span>
              <span style={{ minWidth: 120, fontWeight: 500, fontSize: 16, textTransform: 'capitalize' }}>
                {stat.nombre.replace('-', ' ')} : {stat.valor}
              </span>
              <div style={{ flex: 1, background: '#e3ecfa', borderRadius: 6, height: 10, marginLeft: 8, marginRight: 0 }}>
                <div style={{
                  width: `${Math.min(stat.valor, maxStat) / maxStat * 100}%`,
                  background: '#1976d2',
                  height: '100%',
                  borderRadius: 6,
                  transition: 'width 0.4s',
                }} />
              </div>
            </div>
          );
        })}
      </div>

      <h3>Habilidades:</h3>
      <ul>
        {pokemon.habilidades.map((h, index) => (
          <li key={index}>
            {h.nombre} {h.esta_oculto && "(Oculta)"} (Ranura {h.ranura})
          </li>
        ))}
      </ul>

      <h3>Objetos:</h3>
      <ul>
        {pokemon.objetos.map((item, index) => (
          <li key={index}>{item.nombre}</li>
        ))}
      </ul>

      <h3>Movimiento Principal:</h3>
      <p>{pokemon.movimientos[0].nombre}</p>

      <h3>Sonido:</h3>
      <div className="audio-box">
        <span className="audio-icon" />
        <audio controls src={pokemon.sonidos.ultimo}>
          Tu navegador no soporta audio.
        </audio>
      </div>
    </div>
  );
};

export default PokemonCard;
