export async function runStep<T>(step: () => Promise<T>): Promise<T> {
  return step();
}
