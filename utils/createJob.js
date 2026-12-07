export function createJob({ name, handle }) {
    if (typeof name !== 'string' || !name) throw new Error('createJob: name must be a non-empty string');
    if (typeof handle !== 'function') throw new Error('createJob: handle must be a function');
    return { name, handle };
}
