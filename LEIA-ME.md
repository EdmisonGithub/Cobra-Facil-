# CobraFácil: colocar no ar com login, nuvem e assinatura

## 1. Supabase (banco de dados e login)
1. Crie um projeto gratuito em supabase.com.
2. Em SQL Editor, cole e execute o conteúdo de `supabase/schema.sql`.
3. Em Authentication > Providers > Email, ative e-mail e senha. Para facilitar os testes, pode desligar "Confirm email".
4. Em Project Settings > API, copie a **Project URL** e a chave **anon public**.

## 2. Webhook da Hotmart
1. Instale a CLI do Supabase e, na pasta do projeto, rode:
   - `supabase login` e `supabase link --project-ref SEU_REF`
   - `supabase secrets set HOTMART_HOTTOK=SEU_HOTTOK` (o hottok aparece nas configurações de webhook da Hotmart)
   - `supabase functions deploy hotmart-webhook --no-verify-jwt`
2. Na Hotmart, crie o webhook (Ferramentas > Webhook) apontando para `https://SEU_REF.functions.supabase.co/hotmart-webhook`, com os eventos de compra aprovada, compra completa, cancelamento, reembolso, chargeback e cancelamento de assinatura.
3. Use o envio de teste da Hotmart e confira na tabela `subscriptions` se a linha apareceu. Se os nomes dos eventos ou do campo de e-mail forem diferentes, ajuste `index.ts`.

## 3. Configurar e publicar
1. Edite `config.js` com a URL, a chave anon e o seu link de checkout da Hotmart.
2. Publique a pasta inteira (Netlify, Cloudflare Pages ou Vercel: basta arrastar a pasta).
3. Em Supabase > Authentication > URL Configuration, coloque o endereço do site em Site URL.

## 4. Como o cliente usa
Compra na Hotmart, cria a conta no app com o **mesmo e-mail da compra**, e o acesso é liberado. Se cancelar ou pedir reembolso, o acesso é bloqueado pelo servidor. No celular: abrir o site e escolher "Adicionar à tela inicial".

## Observações
- Sem preencher `config.js`, o app funciona em modo local, sem login.
- A chave `service_role` nunca vai no `config.js`; ela só existe dentro da função no Supabase.
