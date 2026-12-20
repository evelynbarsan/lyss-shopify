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

No **Banner inicial**, configure separadamente para computador e celular as cores e o alinhamento do título e do texto de apoio. As cores móveis vazias usam as cores do computador. Também é possível ajustar a sombra e o degradê sobre a imagem, além de ativar ou desativar e ajustar a cor e a opacidade do degradê na base do celular. A logo é exibida no cabeçalho, não no banner.

No celular, o enquadramento do banner prioriza a área à esquerda da modelo. Aumentar a altura pode ampliar a imagem e cortar suas laterais, conforme a largura da tela.

No celular, o link da coleção aparece quando o botão principal está desativado e pode ser alterado ou ocultado no editor. Ao centralizar a logo no cabeçalho, o menu fica à esquerda e a sacola à direita; o alinhamento à esquerda mantém o layout anterior.

O carrossel **Nossos produtos** exibe o catálogo completo quando nenhuma coleção é selecionada. No editor é possível escolher uma coleção específica, alterar a quantidade de produtos e ajustar a centralização e as cores sobre as imagens.

Ao alterar a página:

- Mantenha cada área de página como uma seção de nível superior em `templates/index.json`; não agrupe as cinco em uma seção pai.
- Preserve os identificadores usados por `assets/lyss-landing.css`, pois o posicionamento original de desktop e celular depende deles.
- Mantenha as regras responsivas compartilhadas em `assets/lyss-landing.css`; o desktop e o celular usam o mesmo conjunto de seções.
- `preview.html` abre a loja Shopify atual para mostrar o cabeçalho, as imagens e o rodapé reais. Ele não renderiza alterações Liquid locais; valide mudanças de tema em uma prévia Shopify antes de publicar.
