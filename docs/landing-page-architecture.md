# Estrutura da página inicial Lyss

Cada área principal da página inicial é uma seção Shopify independente, listada em `templates/index.json`. No editor do tema, as seções podem ser ocultadas, removidas, adicionadas novamente e reordenadas sem afetar as outras.

| Nome no editor | Arquivo da seção | Conteúdo |
| --- | --- | --- |
| Banner inicial | `sections/lyss-home-hero.liquid` | Imagem e textos do banner |
| Galeria de modelos | `sections/lyss-home-collection.liquid` | Imagens da coleção |
| Públicos atendidos | `sections/lyss-home-audiences.liquid` | Título, públicos e botão |
| Diferenciais Lyss | `sections/lyss-home-benefits.liquid` | Carrossel de fotos e diferenciais |
| Chamada final Lyss | `sections/lyss-home-cta.liquid` | Chamada final e botão |

O HTML de cada área fica no snippet de mesmo nome em `snippets/`. Os blocos dentro dessas seções são para editar conteúdo repetível, como públicos, diferenciais e fotos; não substituem as seções independentes.

No **Banner inicial**, configure separadamente para computador e celular as cores, o alinhamento e a sombra do título e do texto de apoio. Também é possível ajustar o degradê sobre a imagem e ativar ou desativar e ajustar a cor, a opacidade e a altura do degradê na base do celular. Valores de altura mais negativos estendem o degradê para cima; -14 px mantém a aparência original. A logo é exibida no cabeçalho, não no banner.

Na **Galeria de modelos**, no computador, as 10 fotos são blocos **Foto do mosaico** (esquerda para a direita, de cima para baixo). Em cada bloco, escolha a foto completa e a posição e o zoom do corte quadrado; ao passar o mouse, a foto inteira abre dentro do bloco, e o tamanho dela é ajustado na seção. Enquanto uma foto não for escolhida, o quadrado mostra o recorte da imagem antiga (`lyss-image-15.webp`). No celular, as mesmas 10 fotos aparecem em duas colunas, sem a foto que abre.

O Banner inicial ocupa a altura visível da tela, incluindo o cabeçalho. No celular, o enquadramento prioriza a área à esquerda da modelo; como o banner usa a altura restante abaixo do cabeçalho ou se sobrepõe a ele, a imagem pode cortar as laterais conforme a largura da tela.

No celular, o link da coleção aparece quando o botão principal está desativado e pode ser alterado ou ocultado no editor. Ao centralizar a logo no cabeçalho, o menu fica à esquerda e a sacola à direita; o alinhamento à esquerda mantém o layout anterior.

O carrossel **Nossos produtos** exibe o catálogo completo quando nenhuma coleção é selecionada. No editor é possível escolher uma coleção específica, alterar a quantidade de produtos e ajustar a centralização e as cores sobre as imagens.

Ao alterar a página:

- Mantenha cada área de página como uma seção de nível superior em `templates/index.json`; não agrupe as cinco em uma seção pai.
- Preserve os identificadores usados por `assets/lyss-landing.css`, pois o posicionamento original de desktop e celular depende deles.
- Mantenha as regras responsivas compartilhadas em `assets/lyss-landing.css`; o desktop e o celular usam o mesmo conjunto de seções. A folha de estilos e as interações são carregadas no tema todo para permitir o reuso dessas seções em outras páginas.
- Mantenha os estilos genéricos isolados em `.lyss-landing-section`, para que seu uso em outras páginas não altere o restante do tema.
- `preview.html` abre a loja Shopify atual para mostrar o cabeçalho, as imagens e o rodapé reais. Ele não renderiza alterações Liquid locais; valide mudanças de tema em uma prévia Shopify antes de publicar.
