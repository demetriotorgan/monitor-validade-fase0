import mongoose, { Schema } from 'mongoose';
import type { IBatch } from '../types/batch.types.js';

export interface IBatchDocument
    extends Omit<IBatch, 'criadoEm' | 'atualizadoEm'>,
    mongoose.Document {
    criadoEm: Date;
    atualizadoEm: Date;
}

const batchSchema = new Schema<IBatchDocument>(
    {
        storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
        lote: { type: String, required: true, trim: true },
        codigoUnico: {
            type: String,
            required: true,
            trim: true,
            match: /^MV1-[A-Z2-9]{8}$/,
        },
        validade: {
            type: String,
            required: true,
            index: true,
            match: /^\d{4}-\d{2}-\d{2}$/,
        },
        quantidadeRecebida: { type: Number, required: true, min: 0.0001 },
        unidadeControleSnapshot: {
            type: String,
            enum: ['unidade', 'kg', 'pacote', 'caixa'],
            required: true,
            trim: true,
        },
        origemLote: {
            type: String,
            enum: ['fornecedor', 'producao_loja'],
            required: true,
        },
        origens: {
            lote: { type: String, required: true },
            validade: { type: String, required: true },
            quantidade: { type: String, required: true },
            custo: { type: String, required: true },
        },
        custo: {
            custoUnitarioSnapshot: { type: Number, required: true, min: 0.0001 },
            valorLote: { type: Number, required: true, min: 0.0001 },
            origem: { type: String, required: true },
        },
        antecedenciaDiasSnapshot: { type: Number, required: true, min: 0 },
        antecedenciaOrigem: {
            type: String,
            enum: ['produto', 'categoria', 'ajuste_manual'],
            required: true,
        },
        receivingImportId: { type: Schema.Types.ObjectId, ref: 'ReceivingImport' },
        linhaOrigem: { type: Number },
        ativo: { type: Boolean, required: true, default: true },
        criadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
        atualizadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    {
        timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
        versionKey: false,
    },
);

batchSchema.index(
    { storeId: 1, productId: 1, lote: 1 },
    { unique: true, partialFilterExpression: { ativo: true } },
);
batchSchema.index(
    { storeId: 1, codigoUnico: 1 },
    { unique: true, partialFilterExpression: { ativo: true } },
);

batchSchema.index({ storeId: 1, validade: 1 });


export const BatchModel =
    mongoose.models.Batch ||
    mongoose.model<IBatchDocument>('Batch', batchSchema);