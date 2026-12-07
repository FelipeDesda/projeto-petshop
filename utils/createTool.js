export function createTool({ name, description, parameters, handle }) {
    if (typeof name !== 'string' || !name) throw new Error('createTool: name must be non-empty string');
    if (typeof description !== 'string' || !description) throw new Error('createTool: description must be non-empty string');
    if (typeof parameters !== 'object' || parameters === null) throw new Error('createTool: parameters must be an object');
    if (typeof handle !== 'function') throw new Error('createTool: handle must be a function');
    return { name, description, parameters, handle };
}
