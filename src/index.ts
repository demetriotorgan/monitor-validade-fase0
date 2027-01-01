import 'dotenv/config'
import express from 'express'
import cors from 'cors';
import connectDB from './config/db.js';

import validadeRoutes from './routers/validade.routes.js'
import produtoRoutes from './routers/produto.routes.js'
import workerRoutes from './routers/worker.routes.js'
import storeRoutes from './routers/store.routes.js';
import categoryRoutes from './routers/category.routes.js';
import productRoutes from './routers/product.routes.js';

import authRouter from './routers/auth.routes.js';
import userRouter from './routers/user.routes.js';
import recebimentoRouter from './routers/recebimento.routes.js';
import movimentoRoutes from './routers/movimento.routes.js'
import perdasRoutes from './routers/perda.routes.js';
import contagemRoutes from './routers/contagem.routes.js'
import alertasRoutes from './routers/alerta.routes.js';
import { errorMiddleware } from './middlewares/error.middleware.js';



const startServer = async () => {
    await connectDB();

    const app = express();


    app.use(express.json());
    app.use(cors());



    const PORT = Number(process.env.PORT) || 3000;

    app.get('/', (_req, res) => {
        res.status(200).json({
            sucesso: true,
            mensagem: 'API Leitor de Validade funcionando'
        })
    });

    app.use('/api', 
        validadeRoutes, 
        produtoRoutes, 
        workerRoutes, 
        storeRoutes, 
        categoryRoutes, 
        productRoutes, 
        recebimentoRouter,        
        movimentoRoutes,
        perdasRoutes,
        contagemRoutes,
        alertasRoutes
    );
    app.use('/api', authRouter);
    app.use('/api', userRouter);

    // Middleware de erro
    app.use(errorMiddleware);

    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    })
};

startServer();

//git push vps HEAD:main

// # 1. Adiciona tudo
// git add .

// # 2. Comita
// git commit -m "feat: sua mudança aqui"

// # 3. Manda para o repo antigo, na sua branch atual, como backup
// git push origin feat/camada-1-2-lifecycle

// # 4. Manda para a VPS, como main, para deploy
// git push vps HEAD:main