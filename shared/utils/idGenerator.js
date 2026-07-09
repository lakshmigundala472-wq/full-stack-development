/**
 * ID generation utilities
 */

const generateId = (items = []) => {
  if (!items || items.length === 0) {
    return 1;
  }
  return Math.max(...items.map(item => item.id)) + 1;
};

// Alternative: UUID generation for distributed systems
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

module.exports = {
  generateId,
  generateUUID
};
