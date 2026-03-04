const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

// Static nonce for CSP
const STATIC_NONCE = 'c29tZSBjb29sIHN0cmluZyB3aWxsIHBvcCB1cCAxMjM=';

module.exports = {
    mode: 'development',
    devtool: 'inline-source-map', // CSP-safe: no eval, still debuggable
    entry: './src/index.js',
    target: 'web',
    output: {
        publicPath: 'auto',
    },
    module: {
        rules: [
            {
                test: /\.(js|jsx)$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env', '@babel/preset-react'],
                    },
                },
            },
            {
                test: /\.css$/,
                use: [MiniCssExtractPlugin.loader, 'css-loader'],
            },
        ],
    },
    plugins: [
        new ModuleFederationPlugin({
            name: 'hostbuildtime',
            remotes: {
                // High priority remotes - loaded at build time
                headerApp: 'headerApp@http://localhost:5001/remoteEntry.js',
                mainApp: 'mainApp@http://localhost:5003/remoteEntry.js',
                // Low priority remotes (footerApp) loaded dynamically at runtime
            },
            // adds react as shared module
            // version is inferred from package.json
            // there is no version check for the required version
            // so it will always use the higher version found
            shared: {
                react: {
                    singleton: true,
                },
                'react-dom': {
                    singleton: true,
                },
            },
        }),
        new MiniCssExtractPlugin({
            filename: '[name].css',
            chunkFilename: '[id].css',
            // insert: function (linkTag) {
            //   // Workaround from https://github.com/webpack/mini-css-extract-plugin/issues/1081
            //   // Manually add nonce to dynamically created <link> tags
            //   linkTag.nonce = window.__webpack_nonce__;
            //   document.head.appendChild(linkTag);
            // }
        }),
        new HtmlWebpackPlugin({
            template: './src/index.html',
            filename: 'index.html',
            inject: false,
            templateParameters: {
                nonce: STATIC_NONCE,
            },
        }),
        new BundleAnalyzerPlugin({
            analyzerMode: 'static',
            reportFilename: 'webpackmf-hostbuildtime-bundle-report.html',
            openAnalyzer: false,
        }),
    ],
    devServer: {
        devMiddleware: {
            writeToDisk: true,
        },
        static: {
            directory: path.join(__dirname, 'dist'),
        },
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
            'Content-Security-Policy': `script-src 'self' 'nonce-${STATIC_NONCE}' 'strict-dynamic'; style-src 'self' 'nonce-${STATIC_NONCE}';`,
        },
        compress: true,
        port: 5000,
        open: false,
        historyApiFallback: true,
    },
};
