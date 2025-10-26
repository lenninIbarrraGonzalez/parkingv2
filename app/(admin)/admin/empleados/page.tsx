'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { getUsers, addUser, updateUser, deleteUser } from '@/lib/storage';
import { validateUser } from '@/lib/validations';
import { generateId, getCurrentISOString } from '@/lib/utils';
import { User, UserRole } from '@/types';

export default function EmpleadosPage() {
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Estados para el modal
  const [showModal, setShowModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<User | null>(null);

  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<UserRole>('empleado');

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = () => {
    const users = getUsers();
    setUsuarios(users);
  };

  const abrirModalNuevo = () => {
    setModoEdicion(false);
    setUsuarioEditando(null);
    limpiarFormulario();
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const abrirModalEditar = (usuario: User) => {
    setModoEdicion(true);
    setUsuarioEditando(usuario);
    setNombre(usuario.nombre);
    setEmail(usuario.email);
    setPassword('');
    setRol(usuario.rol);
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const limpiarFormulario = () => {
    setNombre('');
    setEmail('');
    setPassword('');
    setRol('empleado');
  };

  const cerrarModal = () => {
    setShowModal(false);
    limpiarFormulario();
    setError('');
  };

  const handleGuardar = () => {
    setError('');
    setSuccess('');

    // Si estamos editando y no se ingresó password, no validamos el password
    const dataAValidar = modoEdicion && !password
      ? { nombre, email, password: usuarioEditando?.password || '', rol }
      : { nombre, email, password, rol };

    const validation = validateUser(dataAValidar);

    if (!validation.valid) {
      setError(validation.errors[0].message);
      return;
    }

    // Verificar email duplicado
    const emailExistente = usuarios.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.id !== usuarioEditando?.id
    );

    if (emailExistente) {
      setError('Ya existe un usuario con ese email');
      return;
    }

    setIsLoading(true);

    try {
      if (modoEdicion && usuarioEditando) {
        // Editar usuario existente
        const updates: Partial<User> = {
          nombre,
          email,
          rol,
        };

        // Solo actualizar password si se ingresó uno nuevo
        if (password) {
          updates.password = password;
        }

        updateUser(usuarioEditando.id, updates);
        setSuccess('Usuario actualizado exitosamente');
      } else {
        // Crear nuevo usuario
        const nuevoUsuario: User = {
          id: generateId('user'),
          nombre,
          email,
          password,
          rol,
          activo: true,
          createdAt: getCurrentISOString(),
        };

        addUser(nuevoUsuario);
        setSuccess('Usuario creado exitosamente');
      }

      cargarUsuarios();
      cerrarModal();

      // Mostrar mensaje de éxito por 3 segundos
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error al guardar usuario:', err);
      setError('Error al guardar el usuario');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDesactivar = (usuario: User) => {
    if (!confirm(`¿Estás seguro de que deseas ${usuario.activo ? 'desactivar' : 'activar'} a ${usuario.nombre}?`)) {
      return;
    }

    try {
      if (usuario.activo) {
        deleteUser(usuario.id);
        setSuccess('Usuario desactivado exitosamente');
      } else {
        updateUser(usuario.id, { activo: true });
        setSuccess('Usuario activado exitosamente');
      }

      cargarUsuarios();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error al cambiar estado del usuario:', err);
      setError('Error al cambiar el estado del usuario');
    }
  };

  const rolOptions = [
    { value: 'empleado', label: 'Empleado' },
    { value: 'admin', label: 'Administrador' },
  ];

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Empleados</h1>
          <p className="text-gray-600 mt-1">Administra los usuarios del sistema</p>
        </div>
        <Button onClick={abrirModalNuevo} variant="primary">
          Nuevo Empleado
        </Button>
      </div>

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}
      {success && <Alert variant="success" className="mb-4">{success}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{usuario.nombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{usuario.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={usuario.rol === 'admin' ? 'info' : 'default'}>
                        {usuario.rol === 'admin' ? 'Administrador' : 'Empleado'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={usuario.activo ? 'success' : 'danger'}>
                        {usuario.activo ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <Button
                          onClick={() => abrirModalEditar(usuario)}
                          variant="outline"
                          size="sm"
                        >
                          Editar
                        </Button>
                        <Button
                          onClick={() => handleDesactivar(usuario)}
                          variant={usuario.activo ? 'danger' : 'success'}
                          size="sm"
                        >
                          {usuario.activo ? 'Desactivar' : 'Activar'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {usuarios.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay usuarios registrados
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modal para crear/editar usuario */}
      <Modal
        isOpen={showModal}
        onClose={() => !isLoading && cerrarModal()}
        title={modoEdicion ? 'Editar Usuario' : 'Nuevo Usuario'}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Juan Pérez"
            required
          />

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="juan@ejemplo.com"
            required
          />

          <Input
            label={modoEdicion ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={modoEdicion ? 'Dejar vacío para no cambiar' : 'Mínimo 6 caracteres'}
            required={!modoEdicion}
            helperText={modoEdicion ? 'Dejar en blanco para mantener la contraseña actual' : 'Mínimo 6 caracteres'}
          />

          <Select
            label="Rol"
            options={rolOptions}
            value={rol}
            onChange={(e) => setRol(e.target.value as UserRole)}
            required
          />

          {error && <Alert variant="error">{error}</Alert>}

          <div className="flex space-x-3 pt-4">
            <Button
              onClick={handleGuardar}
              isLoading={isLoading}
              variant="success"
              className="flex-1"
            >
              {modoEdicion ? 'Actualizar' : 'Crear Usuario'}
            </Button>
            <Button
              onClick={cerrarModal}
              variant="outline"
              className="flex-1"
              disabled={isLoading}
            >
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
