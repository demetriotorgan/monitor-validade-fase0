import mongoose, { Schema, Document } from 'mongoose';
import type { ICodigoFornecedor, IProduct } from '../types/product.types.js';

export interface IProductDocument extends IProduct, Document {}

const CodigoFornecedorSchema = new Schema<ICodigoFornecedor>(
  {
    fornecedor: {
      type: String,
      required: [true, 'O fornecedor do código é obrigatório'],
      trim: true,
      maxlength: [255, 'O fornecedor deve ter no máximo 255 caracteres'],
    },
    cProd: {
      type: String,
      required: [true, 'O código do produto no fornecedor é obrigatório'],
      trim: true,
      maxlength: [120, 'O código do fornecedor deve ter no máximo 120 caracteres'],
    },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProductDocument>(
  {
    storeId: {
      type: Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'A loja do produto é obrigatória'],
      index: true,
    },
    codigoBarras: {
      type: String,
      trim: true,
      maxlength: [64, 'O código de barras deve ter no máximo 64 caracteres'],
    },
    codigoBalancaPlu: {
      type: String,
      trim: true,
      maxlength: [64, 'O código de balança PLU deve ter no máximo 64 caracteres'],
    },
    nome: {
      type: String,
      required: [true, 'O nome do produto é obrigatório'],
      trim: true,
      maxlength: [255, 'O nome do produto deve ter no máximo 255 caracteres'],
    },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'A categoria do produto é obrigatória'],
      index: true,
    },
    unidadeControle: {
      type: String,
      required: [true, 'A unidade de controle do produto é obrigatória'],
      trim: true,
      lowercase: true,
      maxlength: [40, 'A unidade de controle deve ter no máximo 40 caracteres'],
    },
    codigosFornecedor: {
      type: [CodigoFornecedorSchema],
      default: [],
    },
    vidaUtilTipicaDias: {
      type: Number,
      min: [1, 'A vida útil típica deve ser maior que zero'],
      validate: {
        validator: Number.isInteger,
        message: 'A vida útil típica deve ser um número inteiro de dias',
      },
    },
    antecedenciaPadraoDias: {
      type: Number,
      min: [1, 'A antecedência padrão deve ser maior que zero'],
      validate: {
        validator: Number.isInteger,
        message: 'A antecedência padrão deve ser um número inteiro de dias',
      },
    },
    ativo: {
      type: Boolean,
      required: true,
      default: true,
    },
    origemCadastro: {
      type: String,
      required: [true, 'A origem do cadastro é obrigatória'],
      trim: true,
      lowercase: true,
      default: 'manual',
      maxlength: [80, 'A origem do cadastro deve ter no máximo 80 caracteres'],
    },
    criadoPor: {
      type: Schema.Types.ObjectId,
    },
    atualizadoPor: {
      type: Schema.Types.ObjectId,
    },
  },
  {
    timestamps: {
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
    },
    versionKey: false,
  }
);

ProductSchema.path('codigoBarras').validate(function (this: IProductDocument) {
  return Boolean(this.codigoBarras?.trim() || this.codigoBalancaPlu?.trim());
}, 'O produto deve ter código de barras ou código de balança PLU');

ProductSchema.index(
  { storeId: 1, codigoBarras: 1 },
  {
    unique: true,
    partialFilterExpression: {
      ativo: true,
      codigoBarras: { $type: 'string' },
    },
  }
);

ProductSchema.index(
  { storeId: 1, codigoBalancaPlu: 1 },
  {
    unique: true,
    partialFilterExpression: {
      ativo: true,
      codigoBalancaPlu: { $type: 'string' },
    },
  }
);

ProductSchema.index({ storeId: 1, ativo: 1, nome: 1 });
ProductSchema.index({ storeId: 1, categoriaId: 1, ativo: 1 });

export const ProductModel = mongoose.model<IProductDocument>('Product', ProductSchema);
