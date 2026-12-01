import palindromoXml from '../../examples/palindromo_2fitas.jff?raw';
import anbnanXml from '../../examples/anbnan_2fitas.jff?raw';
import duplicaXml from '../../examples/duplica_w_2fitas.jff?raw';

export const EXEMPLOS = [
  {
    id: 'anbnan',
    nome: 'a^n b^n a^n (2 fitas, linear)',
    descricao: 'Reconhece { a^n b^n a^n | n > 0 } usando a Fita 2 como contador.',
    entradaPadrao: 'aabbaa',
    xml: anbnanXml,
  },
  {
    id: 'palindromo',
    nome: 'Palíndromo sobre {a, b}',
    descricao: 'Copia a Fita 1 na Fita 2 e compara andando em direções opostas.',
    entradaPadrao: 'abba',
    xml: palindromoXml,
  },
  {
    id: 'duplica',
    nome: 'Duplicador f(w) = ww',
    descricao: 'Transdutor sobre {a, b} que escreve ww na Fita 1.',
    entradaPadrao: 'aba',
    xml: duplicaXml,
  },
];
