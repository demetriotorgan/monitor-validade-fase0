import 'dotenv/config';
import mongoose from 'mongoose';
import { StoreModel } from '../models/Store.js';
import { UserModel } from '../models/User.js';

async function main() {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    const nome = process.env.ADMIN_NOME;
    const email = process.env.ADMIN_EMAIL;
    const senha = process.env.ADMIN_SENHA;
    const storeId = process.env.ADMIN_STORE_ID;

    if (!mongoUri || !nome || !email || !senha || !storeId) {
        throw new Error(
            'Configure MONGODB_URI, ADMIN_NOME, ADMIN_EMAIL, ADMIN_SENHA e ADMIN_STORE_ID'
        );
    }

    await mongoose.connect(mongoUri);

    const loja = await StoreModel.findById(storeId);

    if (!loja) {
        throw new Error('Loja do admin inicial não encontrada');
    }

    const existente = await UserModel.findOne({ email: email.toLowerCase() });

    if (existente) {
        console.log('Admin inicial já existe:', existente.email);
        await mongoose.disconnect();
        return;
    }

    const admin = await UserModel.create({
        nome,
        email: email.toLowerCase(),
        senha,
        cargo: 'ADMIN',
        storeIds: [storeId],
        ativo: true,
    });

    console.log('Admin inicial criado:', {
        id: admin._id.toString(),
        nome: admin.nome,
        email: admin.email,
        cargo: admin.cargo,
        storeIds: admin.storeIds.map(
            (id: mongoose.Types.ObjectId) => id.toString()
        ),
    });

    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
});