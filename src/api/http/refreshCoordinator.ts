export type RefreshOperation<TPayload> = () => Promise<TPayload>

export function createRefreshCoordinator<TPayload>() {
  let inFlightRefresh: Promise<TPayload> | null = null

  async function runSingleFlight(operation: RefreshOperation<TPayload>): Promise<TPayload> {
    if (!inFlightRefresh) {
      inFlightRefresh = operation().finally(() => {
        inFlightRefresh = null
      })
    }

    return inFlightRefresh
  }

  return {
    runSingleFlight,
  }
}
