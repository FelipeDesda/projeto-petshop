export function createCommand({ name, handle }) {
    if (typeof name !== 'string' || !name) throw new Error('createCommand: name must be a non-empty string');
    if (typeof handle !== 'function') throw new Error('createCommand: handle must be a function');
    return { name, handle };
}
