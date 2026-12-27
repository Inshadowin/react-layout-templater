const path = require('path');

module.exports = {
  entry: './demo/index.tsx',
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'demo-dist'),
    clean: true,
  },
  devServer: {
    port: 5002,
    compress: true,
    historyApiFallback: true,
    static: {
      directory: path.resolve(__dirname, 'public'),
    },
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'ts-loader',
          options: {
            configFile: 'tsconfig.demo.json',
            transpileOnly: true,
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
};
