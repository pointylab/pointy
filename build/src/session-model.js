/**
 * Change the model of this session only: what DSH's selectModel does, minus
 * saving it as the default model. The choice lasts until the session switches
 * again. DSH 0.2.2+ records it through `agent.model.select`, older hosts
 * through the session controller's `selectForNextRequest`. Returns whether the
 * session took the choice; when it cannot, the session keeps its model.
 */
export async function selectForSession(host, agent, request, logger) {
    const agents = host.sessionAgents;
    const selectOnAgent = typeof agent.model?.select === 'function' ? (selection) => agent.model.select(selection) : undefined;
    const selectLegacy = agents?.selectForNextRequest && host.resolveCallConfig
        ? (selection) => agents.selectForNextRequest(agent, selection)
        : undefined;
    if (!selectOnAgent && !selectLegacy) {
        logger.warn('pointy: this DSH cannot change one session\'s model without saving the default; keeping the session\'s model');
        return false;
    }
    const apply = async () => {
        if (selectOnAgent) {
            // Same as the host: resolving only validates; the raw request is recorded
            // so an effort left to the adapter is not pinned.
            await host.resolveCallConfig?.(request);
            selectOnAgent(request);
            return;
        }
        const resolved = await host.resolveCallConfig(request);
        selectLegacy({ provider: resolved.provider, model: resolved.model, ...(resolved.reasoningEffort === undefined ? {} : { reasoningEffort: resolved.reasoningEffort }) });
    };
    try {
        await (agents?.serializeImageAdmission ? agents.serializeImageAdmission(agent, apply) : apply());
        return true;
    }
    catch (error) {
        logger.warn(`pointy: could not change the session's model, keeping it: ${error?.message ?? error}`);
        return false;
    }
}
