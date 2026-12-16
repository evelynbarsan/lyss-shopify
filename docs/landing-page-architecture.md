# Estrutura da página inicial Lyss

Cada área principal da página inicial é uma seção Shopify independente, listada em `templates/index.json`. No editor do tema, as seções podem ser ocultadas, removidas, adicionadas novamente e reordenadas sem afetar as outras.

| Nome no editor | Arquivo da seção | Conteúdo |
| --- | --- | --- |
| Banner inicial | `sections/lyss-home-hero.liquid` | Banner e logo |
| Galeria de modelos | `sections/lyss-home-collection.liquid` | Imagens da coleção |
| Públicos atendidos | `sections/lyss-home-audiences.liquid` | Título, públicos e botão |
| Diferenciais Lyss | `sections/lyss-home-benefits.liquid` | Carrossel de fotos e diferenciais |
| Chamada final Lyss | `sections/lyss-home-cta.liquid` | Chamada final e botão |

O HTML de cada área fica no snippet de mesmo nome em `snippets/`. Os blocos dentro dessas seções são para editar conteúdo repetível, como públicos, diferenciais e fotos; não substituem as seções independentes.

No **Banner inicial**, as configurações da seção permitem definir as cores do título e do texto de apoio, ativar a sombra e ajustar sua cor e intensidade, além de ativar e personalizar um degradê da esquerda para a direita sobre a imagem. As cores dos textos vazias preservam as cores originais de cada dispositivo. No celular, a transição branca existente na base da imagem permanece independente do degradê configurável.

Ao alterar a página:

- Mantenha cada área de página como uma seção de nível superior em `templates/index.json`; não agrupe as cinco em uma seção pai.
- Preserve os identificadores usados por `assets/lyss-landing.css`, pois o posicionamento original de desktop e celular depende deles.
- Mantenha as regras responsivas compartilhadas em `assets/lyss-landing.css`; o desktop e o celular usam o mesmo conjunto de seções.
- `preview.html` abre a loja Shopify atual para mostrar o cabeçalho, as imagens e o rodapé reais. Ele não renderiza alterações Liquid locais; valide mudanças de tema em uma prévia Shopify antes de publicar.
