import type { BugReport, BugReportService } from '../contracts'
import { delay } from './productService'

/** Local-only report receiver used until a real support destination exists. */
export class MockBugReportService implements BugReportService {
  readonly reports: BugReport[] = []

  async submit(report: BugReport): Promise<void> {
    await delay(undefined)
    const storedReport = {
      ...report,
      diagnostics: report.diagnostics ? { ...report.diagnostics } : undefined,
    }
    this.reports.push(storedReport)

    let capturedInLaunchTerminal = false
    try {
      const bridge = globalThis.window?.toolwatcher
      if (bridge) {
        capturedInLaunchTerminal = await bridge.captureBugReport(JSON.stringify(storedReport))
      }
    } catch {
      // The report remains available in the local mock service.
    }

    if (!capturedInLaunchTerminal) {
      console.info('[mock-bug-report] report captured locally (mock only):', storedReport)
    }
  }
}
