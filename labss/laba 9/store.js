function shopReducer(state = { items: [], editingId: null }, action) {
  switch (action.type) {
    case 'shop/edit':
      return { ...state, editingId: action.payload };
    case 'shop/save': {
      const item = action.payload;
      const items = state.editingId === null
        ? [...state.items, item]
        : state.items.map(row => row.id === state.editingId ? item : row);
      return { items, editingId: null };
    }
    case 'shop/remove':
      return {
        items: state.items.filter(item => item.id !== action.payload),
        editingId: state.editingId === action.payload ? null : state.editingId
      };
    default:
      return state;
  }
}

function postsReducer(state = [], action) {
  switch (action.type) {
    case 'posts/add':
      return [action.payload, ...state];
    case 'posts/remove':
      return state.filter(post => post.id !== action.payload);
    default:
      return state;
  }
}

function loadPosts() {
  try {
    const posts = JSON.parse(localStorage.getItem('lab9.posts'));
    return Array.isArray(posts) ? posts : [];
  } catch {
    return [];
  }
}

const store = Redux.createStore(
  Redux.combineReducers({ shop: shopReducer, posts: postsReducer }),
  { posts: loadPosts() }
);
