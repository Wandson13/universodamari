# Universo da Mari

Loja online de roupas, calçados, lingerie, cuecas, perfumes e acessórios.
Site estático (GitHub Pages) com banco de dados e login pelo [Supabase](https://supabase.com).

**Site:** https://wandson13.github.io/universodamari/

## Páginas

| Página | O que faz |
|---|---|
| `index.html` | Vitrine com categorias, busca e ordenação |
| `produto?id=N` | Página do produto: fotos, tamanhos com estoque, quantidade, sugestões |
| `checkout` | Finalizar pedido (exige login): endereço, forma de pagamento, confirmação e envio pelo WhatsApp |
| `conta` | Área do cliente: entrar, criar conta, recuperar senha, meus pedidos, meus dados |
| `pagar?pedido=N` | Pagamento online pelo Mercado Pago (Pix com QR Code, cartão, boleto) |
| `admin` | Administração: painel, pedidos, entregas, produtos (fotos e variações), estoque, cupons, clientes e aparência da loja |

O estoque baixa sozinho quando o cliente confirma o pedido e volta quando o pedido é cancelado no admin.

## Modo demonstração

Enquanto `js/config.js` estiver sem `SUPABASE_URL` e `SUPABASE_ANON_KEY`, o site funciona em **modo demonstração**:
tudo fica salvo só no navegador de quem está usando. Admin de teste: `admin@demo.com` / `admin123`.

## Ligar ao Supabase (dados reais)

1. Crie uma conta em https://supabase.com e um **New project** (anote a senha do banco).
2. Vá em **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication → URL Configuration**, coloque em **Site URL**: `https://wandson13.github.io/universodamari/`
4. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public** e cole em `js/config.js`.
   Essas duas são públicas por natureza; os dados são protegidos pelas regras de segurança do `schema.sql`.
   **Nunca** coloque a chave `service_role` no site.
5. Abra o site, vá em **Entrar → Criar conta** e cadastre o e-mail da administradora.
6. No **SQL Editor**, rode (trocando o e-mail):
   ```sql
   update public.profiles set is_admin = true where email = 'seu-email@exemplo.com';
   ```
7. Pronto: entre em `admin` com essa conta.

Por padrão o Supabase pede confirmação de e-mail no cadastro. Para desligar:
**Authentication → Sign In / Providers → Email → Confirm email**.

## Entregas locais

No admin, aba **🚚 Entregas**: cidade atendida, bairros com taxa e prazo, taxa para outros bairros, frete grátis a partir de um valor
e retirada na loja. O checkout calcula o frete pelo bairro (o servidor confere de novo) e bloqueia endereços fora da área.
Na aba **Pedidos** você muda a etapa (Recebido → Confirmado → Em separação → Saiu para entrega / Pronto para retirada → Entregue),
coloca previsão e recado, e avisa o cliente no WhatsApp com a mensagem pronta. O cliente acompanha tudo em **Minha conta → Meus pedidos**.

## Pagamento online (Mercado Pago)

O cliente paga no próprio site (Pix, cartão de crédito/débito ou boleto) com o formulário oficial do Mercado Pago.
A cobrança é feita pela Edge Function `supabase/functions/mercadopago`, que usa o valor do pedido gravado no banco
e confirma o pedido sozinha quando o pagamento é aprovado (aviso automático do Mercado Pago).

1. Mercado Pago Developers → Suas integrações → criar aplicação → copiar **Public Key** e **Access Token**.
2. Supabase → **Edge Functions → Secrets** → criar `MP_ACCESS_TOKEN` com o Access Token. **Nunca** coloque o Access Token no site.
3. Admin → **💳 Pagamentos** → colar a **Public Key**, escolher as parcelas, marcar “Oferecer pagamento pelo site” e salvar.
4. (Opcional) Webhooks no Mercado Pago com a URL mostrada no admin e o segredo `MP_WEBHOOK_SECRET` no Supabase.

Para testar sem dinheiro de verdade, use as credenciais de teste (começam com `TEST-`) e os cartões de teste do Mercado Pago.

## Configurações

Em `js/config.js`: número do WhatsApp. O frete fixo (R$ 19,90, grátis acima de R$ 199) só vale enquanto nenhum bairro
estiver cadastrado na aba Entregas.
