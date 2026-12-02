// Reducer de la sesión (se usa con useReducer en AuthProvider)
export const sesionVacia = { user: null, token: null, expiraEn: null, motivo: null };

export function authReducer(state, action) {
  switch (action.type) {
    case 'login':
      return { user: action.user, token: action.token, expiraEn: action.expiraEn, motivo: null };
    case 'logout':
      return { ...sesionVacia, motivo: 'salida' };
    case 'expirada':
      return { ...sesionVacia, motivo: 'expirada' };
    default:
      return state;
  }
}
