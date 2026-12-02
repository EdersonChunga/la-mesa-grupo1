// Solo lo usa Jest (Vite compila por su cuenta).
// El plugin reemplaza import.meta.env (propio de Vite) por valores fijos durante las pruebas.
const importMetaEnv = ({ types: t }) => ({
  visitor: {
    MemberExpression(path) {
      const { object, property } = path.node;
      if (t.isMetaProperty(object) && property.name === 'env') {
        path.replaceWithSourceString("({ VITE_API_URL: 'http://localhost:8080', BASE_URL: '/' })");
      }
    },
  },
});

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [importMetaEnv],
};
