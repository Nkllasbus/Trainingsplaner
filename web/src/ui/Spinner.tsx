// iOS-Aktivitätsanzeige (8 Striche, die reihum aufleuchten)
export function Spinner({ groesse = 28 }: { groesse?: number }) {
  return (
    <svg className="spinner-ios" width={groesse} height={groesse} viewBox="0 0 28 28" aria-label="Lädt">
      {[...Array(8)].map((_, i) => (
        <rect key={i} x="12.75" y="2" width="2.5" height="7" rx="1.25" fill="currentColor"
          transform={`rotate(${i * 45} 14 14)`} opacity={0.25}>
          <animate attributeName="opacity" values="1;0.25" dur="0.8s" begin={`${(i - 8) * 0.1}s`} repeatCount="indefinite" />
        </rect>
      ))}
    </svg>
  );
}
