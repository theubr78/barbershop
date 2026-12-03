# Etapa 4: ligar os logins separados

Siga na ordem. Cada passo funciona com o anterior, então o site não para.
Faça num horário de pouco movimento; leva uns 15 minutos.

## 1. Publicar as regras de transição

Firebase › Firestore › Regras: cole o conteúdo de `docs/etapa-4-regras-transicao.rules` e clique em Publicar.

## 2. Criar a conta do Felipe

Firebase › Authentication › Users › Adicionar usuário, com o e-mail real dele e uma senha provisória.
Na mesma lista, copie o **UID do usuário** do Samuel e o do Felipe.

## 3. Criar os vínculos

Firebase › Firestore › Dados › `barbershops` › `demo` › Iniciar coleção: `staff`.
O ID de cada documento é o UID. Os campos são do tipo string:

| ID do documento | barberId   | role     |
| --------------- | ---------- | -------- |
| UID do Samuel   | `barber-1` | `owner`  |
| UID do Felipe   | `barber-2` | `barber` |

## 4. Rodar a migração

No terminal do VS Code (PowerShell), na pasta do projeto. A senha não aparece na tela nem é salva:

```powershell
$env:SEED_EMAIL = 'samuel.r.28@hotmail.com'
$s = Read-Host 'Senha do Samuel' -AsSecureString
$env:SEED_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))

node scripts/migrate-2026-12-barbeiros.js             # só mostra o que vai mudar
node scripts/migrate-2026-12-barbeiros.js --aplicar   # grava
```

## 5. Publicar o código

Push para a `main` e esperar o Netlify.

## 6. Rodar a migração de novo

Pega os agendamentos feitos pelo site antigo entre os passos 4 e 5:

```powershell
node scripts/migrate-2026-12-barbeiros.js --aplicar
Remove-Item Env:SEED_PASSWORD
```

## 7. Publicar as regras finais

Firebase › Firestore › Regras: cole o conteúdo de `firestore.rules` e clique em Publicar.
Depois disso a migração não roda mais (nem precisa).

## 8. Conferir

Entre com as duas contas. Cada uma mostra só a própria agenda.

Se algo der errado depois do passo 7, publique de novo as regras de transição.
