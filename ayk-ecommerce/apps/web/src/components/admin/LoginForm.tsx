import { useState } from 'react';
import { Shield, Lock, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { COLORS } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';

interface LoginFormProps { onCancel: () => void; }

export function LoginForm({ onCancel }: LoginFormProps) {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const { login, isLoading, error } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await login(credentials.username, credentials.password)) window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: COLORS.bg }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl border-2" style={{ borderColor: COLORS.border }}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})` }}>
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-serif font-bold" style={{ color: COLORS.text }}>Admin Access</h1>
          <p className="text-sm mt-2" style={{ color: COLORS.textMuted }}>Secure login required</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Username" value={credentials.username} onChange={e => setCredentials(p => ({ ...p, username: e.target.value }))} required icon={<User className="w-5 h-5" />} placeholder="admin" />
          <Input label="Password" type="password" value={credentials.password} onChange={e => setCredentials(p => ({ ...p, password: e.target.value }))} required icon={<Lock className="w-5 h-5" />} placeholder="••••••••" />
          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
            <Button type="submit" isLoading={isLoading} className="flex-1">Login</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
