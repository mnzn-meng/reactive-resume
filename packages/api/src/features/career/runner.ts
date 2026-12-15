/** Both supported runtimes provide a scheduler: Node ticks in-process, Cloudflare uses scheduled triggers. */
export const isCareerSchedulingEnabled = () => true;
