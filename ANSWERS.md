# Assessment Answers

### What was your approach (thought process) to tackling this project?

I approached this challenge as a B2B integration proof-of-concept. I aimed to establish a clean contract for partner robo-advisors while keeping internal mechanics modular and extensible. I chose a standard architecture (`controller` -> `service` -> `repository`) using Express and TypeScript.

I separted the server startup (`server.ts`) from express app initialization (`app.ts`) to ensure clean unit/integration test readiness, and extracted configuration settings (like decimal precision limits) into an isolated config module.

### What assumptions did you make?

1. **Market Schedule:** I assumed baseline trading schedule rules where orders submitted over weekends automatically shift execution timestamp to Monday morning.
2. **Fallback Stock Pricing:** As per requirements, stock prices default to $100.00 unless the partner explicitly passes a custom `marketPrice` property inside their portfolio payload.
3. **Volatility:** Since the challenge specifies that data should not survive application restarts, I backed the storage layer with a lightweight in-memory array rather than using an external database dependency.

### What challenges did you face when creating your solution?

1. **Floating-Point Rounding Gaps:** Dividing money across odd stock counts can produce infinite floats. Converting these quantities into fixed decimal strings (e.g., 3 or 7 decimal places) can introduce slight rounding discrepancies between requested capital and actual stock cost. I addressed this by keeping precision handling centralized in `appConfig.ts` and explicitly recording both `allocatedAmount` and `actualCost`.
2. Summing floats like `33.33 + 33.33 + 33.34` some times JS can evaluate to `100.00000000000001`. I added floating-point margin checks (`Math.abs(totalAlloc - 100) > 0.001`) during input validation to prevent valid 100% allocations from failing unnecessarily.

3. Typescirpt project set up it has been yeasr since i have used typescript i faced issue settting up.

### If you were to migrate your code to a production environment, what changes and controls would you put in place?

- **Persistence & Transactions:** Replace in-memory array storage with PostgreSQL persist order ledgers securely.
- **Security & Authentication:** JWT and rate-limiting (via Redis) to prevent endpoint abuse.
- **Financial Precision Libraries:** `big.js` or `dinero.js` to eliminate binary floating-point errors .
- **Observability:** Replace `console.log` console timers with structured logger middleware (such as `pino` or `winston`) and export metric spans to OpenTelemetry/Datadog.

### If you’ve used LLMs to solve the challenge, describe how and where you’ve used it.

I utilized LLMs as an engineering assistant for two main tasks:

1. **Generating Mock Scenarios for Unit Tests:** I used an LLM to quickly draft test payloads (such as varied portfolio weights and custom stock prices) to speed up test coverage writing.
2. **Drafting Initial Project Scaffolding:** I used an LLM to outline the basic Express and Vitest configuration boilerplate so I could focus on implementing the core domain math inside `orderService.ts`.
