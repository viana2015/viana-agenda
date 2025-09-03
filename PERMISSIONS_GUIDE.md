# Sistema de Permissões - Viana Agenda

## Visão Geral

O sistema de permissões foi implementado para controlar o acesso a diferentes funcionalidades da aplicação, especialmente operações críticas como exclusão de dados.

## Estrutura de Roles

### Tipos de Usuário

- **admin**: Administrador com acesso total
- **user**: Usuário comum com acesso limitado

### Permissões por Role

| Operação         | Admin | User |
| ---------------- | ----- | ---- |
| Visualizar dados | ✅    | ✅   |
| Criar/Editar     | ✅    | ✅   |
| **Deletar**      | ✅    | ❌   |
| Gerenciar roles  | ✅    | ❌   |

## Arquivos Importantes

### 1. Schema do Banco (`src/db/schema.ts`)

```typescript
export const userRoleEnum = pgEnum("user_role", ["admin", "user"]);

export const usersTables = pgTable("users", {
  // ... outros campos
  role: userRoleEnum("role").default("user").notNull(),
});
```

### 2. Biblioteca de Permissões (`src/lib/permissions.ts`)

Contém funções utilitárias para verificação de permissões:

- `requireAuth()`: Verifica autenticação
- `requireAdmin()`: Verifica se é admin
- `requireRole(role)`: Verifica role específico
- `requireClinicAccess()`: Verifica acesso à clínica

### 3. Hook Frontend (`src/hooks/use-permissions.ts`)

Para usar no frontend:

```typescript
const { isAdmin, canDelete, canEdit } = usePermissions();

if (canDelete()) {
  // Mostrar botão de deletar
}
```

### 4. Componente de Badge (`src/components/ui/role-badge.tsx`)

Para exibir o role do usuário:

```typescript
<RoleBadge role={user.role} />
```

### 5. Componentes de Interface Melhorados

- **UserRoleIndicator** (`src/components/permissions/user-role-indicator.tsx`): Mostra o status de permissões do usuário
- **PermissionTooltip** (`src/components/permissions/permission-tooltip.tsx`): Tooltip explicativo para botões desabilitados

## Operações Protegidas

### Delete Actions

Todas as operações de delete foram protegidas:

- `src/actions/delete-patient/index.ts`
- `src/actions/delete-doctor/index.ts`
- `src/actions/delete-appointment/index.ts`

Agora usam `requireAdminClinicAccess()` para verificar:

1. Se o usuário está autenticado
2. Se o usuário é admin
3. Se tem acesso à clínica do recurso

### Gerenciamento de Roles

- `src/actions/update-user-role/index.ts`: Permite admins alterarem roles de outros usuários

## Como Usar

### No Backend (Server Actions)

```typescript
import { requireAdmin, requireAuth } from "@/lib/permissions";

export const minhaAction = actionClient.action(async () => {
  // Para operações que requerem admin
  const user = await requireAdmin();

  // Para operações que requerem apenas autenticação
  const user = await requireAuth();
});
```

### No Frontend (Components)

```typescript
import { usePermissions } from "@/hooks/use-permissions";

function MeuComponente() {
  const { isAdmin, canDelete } = usePermissions();

  return (
    <div>
      {canDelete() && (
        <button onClick={handleDelete}>
          Deletar
        </button>
      )}
    </div>
  );
}
```

## Configuração de Usuário Admin

### 1. Via Banco de Dados

```sql
UPDATE users SET role = 'admin' WHERE email = 'seu-email@exemplo.com';
```

### 2. Via Action (por outro admin)

Use a action `updateUserRole` para alterar o role de um usuário.

## Migração Aplicada

A migração `0002_square_galactus.sql` foi aplicada, adicionando:

- Enum `user_role` com valores 'admin' e 'user'
- Coluna `role` na tabela `users` com valor padrão 'user'

## Segurança

- ✅ Todas as operações de delete protegidas
- ✅ Verificação tanto no frontend quanto no backend
- ✅ Usuários não podem alterar seus próprios roles
- ✅ Verificação de acesso à clínica mantida
- ✅ Valores padrão seguros (role = 'user')

## Melhorias na Interface

### Botões Inteligentes

- ✅ **Botões de Delete Condicionais**: Apenas admins veem botões de exclusão funcionais
- ✅ **Feedback Visual**: Usuários não-admin veem botões desabilitados com texto explicativo
- ✅ **Tooltips Informativos**: Explicações sobre permissões necessárias

### Componentes Atualizados

- ✅ **Pacientes**: `src/app/(protected)/patients/components/table-actions.tsx`
- ✅ **Médicos**: `src/app/(protected)/doctors/components/doctor-card.tsx`
- ✅ **Agendamentos**: `src/app/(protected)/appointments/components/table-actions.tsx`

### Experiência do Usuário

```typescript
// Para usuários não-admin, o botão aparece assim:
<DropdownMenuItem disabled className="opacity-50">
  <TrashIcon className="mr-2 h-4 w-4 text-gray-400" />
  Excluir (Apenas admins)
</DropdownMenuItem>

// Para admins, funciona normalmente:
<AlertDialog>
  <AlertDialogTrigger asChild>
    <DropdownMenuItem>
      <TrashIcon className="mr-2 h-4 w-4 text-red-500" />
      Excluir
    </DropdownMenuItem>
  </AlertDialogTrigger>
</AlertDialog>
```

## Próximos Passos Sugeridos

1. **Interface de Gerenciamento**: Criar tela para admins gerenciarem usuários e roles
2. **Logs de Auditoria**: Registrar operações críticas para auditoria
3. **Roles Granulares**: Adicionar roles mais específicos (ex: 'doctor', 'receptionist')
4. **Permissões por Módulo**: Controlar acesso a módulos específicos da aplicação
