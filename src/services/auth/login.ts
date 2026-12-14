import type { LoginInputValidado, LoginResponseDTO } from '../../dtos/auth.dto.js';
import { ErroAuth } from '../../erros/auth.erros.js';
import { mapearParaUsuarioResponseDTO } from '../../mappers/user.mapper.js';
import { UserModel } from '../../models/User.js';
import { generateToken } from '../../utils/generateToken.js';
import type mongoose from 'mongoose';


export async function login(
    dados: LoginInputValidado
): Promise<LoginResponseDTO> {
    const usuario = await UserModel.findOne({ email: dados.email }).select('+senha');

    if (!usuario) {
        throw new ErroAuth('Credenciais inválidas', 401, 'AUTH_CREDENCIAIS_INVALIDAS');
    }

    if (!usuario.ativo) {
        throw new ErroAuth('Usuário desativado', 403, 'AUTH_USUARIO_INATIVO');
    }

    const senhaCorreta = await usuario.compararSenha(dados.senha);

    if (!senhaCorreta) {
        throw new ErroAuth('Credenciais inválidas', 401, 'AUTH_CREDENCIAIS_INVALIDAS');
    }

    usuario.ultimoLogin = new Date();
    await usuario.save({ validateBeforeSave: false });

    const token = generateToken({
        id: usuario._id.toString(),
        cargo: usuario.cargo,
        storeIds: usuario.storeIds.map(
            (storeId: mongoose.Types.ObjectId) => storeId.toString()
        ),
    });

    return {
        token,
        usuario: mapearParaUsuarioResponseDTO(usuario),
    };
}