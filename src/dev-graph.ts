import { Graph } from './components/Graph/Graph';

// Declare graph property on window
declare global {
    interface Window {
        graph: Graph;
    }
}

// Initialize the graph when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('graph-root');
    if (!root) {
        console.error('Graph container element not found');
        return;
    }

    // Create graph instance with test configuration
    window.graph = new Graph(root, {
        showInput: true,
        defaultEquation: 'y = x',
        width: 500,
        height: 500
    });
});
