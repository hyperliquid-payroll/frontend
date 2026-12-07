export default function Home() {
  return (
    <div>
      <div className="card">
        <h2>Hyper-Liquid Payroll</h2>
        <p className="muted">
          Autonomous Cross-Border Treasury &amp; Yield-Streaming Protocol. Employers deposit
          USDC and stream salaries; idle treasury balance can earn yield between pay cycles.
          Employees claim their streamed salary at any time and withdraw to their local
          currency through a Stellar anchor.
        </p>
      </div>
      <div className="row">
        <div className="card" style={{ flex: 1, minWidth: 260 }}>
          <h2>I&apos;m an employer</h2>
          <p className="muted">
            Deposit treasury funds, register employees with a streaming rate, and route idle
            balance into yield.
          </p>
          <a href="/employer">
            <button className="primary">Open employer dashboard</button>
          </a>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 260 }}>
          <h2>I&apos;m an employee</h2>
          <p className="muted">
            Check what you&apos;ve accrued, claim it, and withdraw to your local currency.
          </p>
          <a href="/employee">
            <button className="primary">Open employee dashboard</button>
          </a>
        </div>
      </div>
    </div>
  );
}
