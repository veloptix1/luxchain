export default function Dashboard() {
  return (
    <div style={{ backgroundColor: '#0B1B3A', color: 'white', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Test Dashboard</h1>
      <p>Si tu vois ce message, la page fonctionne !</p>
      <a href="/connexion" style={{ color: '#C8A24A', marginTop: '20px' }}>Retour à la connexion</a>
    </div>
  );
}
