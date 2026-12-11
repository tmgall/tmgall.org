const games = [
  {
    path: '/games/countries',
    name: 'Name Every Country',
    description: 'Name all 197 countries from memory while a world map fills in as you go.',
    tags: ['Geography', '197 answers', 'Timed'],
  },
]

function GamesPage({ onNavigate }) {
  return (
    <section>
      <div className="container">
        <p className="section-label">Games</p>
        <h1 className="games-title">Trivia training</h1>
        <p className="games-intro">Small memory games I use to practice trivia. Progress stays in your browser.</p>
        <div className="games-grid">
          {games.map((game) => (
            <a
              key={game.path}
              href={game.path}
              className="game-card"
              onClick={(event) => onNavigate(event, game.path)}
            >
              <h2 className="game-card-name">{game.name}</h2>
              <p className="game-card-desc">{game.description}</p>
              <div className="game-card-tags">
                {game.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <span className="game-card-play">Play →</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default GamesPage
