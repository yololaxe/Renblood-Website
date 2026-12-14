export default function StatCard({ icon, label, value, bonus, tooltip }) {
  return <details className="character-stat">
    <summary aria-label={`${label} : ${value}. Détails du calcul`}><span className="character-stat-name"><span aria-hidden="true">{icon}</span>{label}</span>
      <span className="character-stat-values"><strong>{value}</strong>{bonus > 0 && <small>+{bonus}</small>}<span className="character-stat-info" aria-hidden="true">i</span></span>
    </summary>
    <p>{tooltip}</p>
  </details>;
}
