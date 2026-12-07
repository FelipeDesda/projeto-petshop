export function createEvent({ name, handle }) {
    if (typeof name !== 'string' || !name) throw new Error('createEvent: name must be a non-empty string');
    if (typeof handle !== 'function') throw new Error('createEvent: handle must be a function');
    return { name, handle };
}
