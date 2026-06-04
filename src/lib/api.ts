// src/lib/api.ts
// ──────────────────────────────────────────────────────────────
//  Cliente HTTP para comunicarse con el backend Express
//  Reemplaza los datos en memoria del StoreProvider
// ──────────────────────────────────────────────────────────────

const BASE = "http://localhost:3001/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? "Error de red");
  }
  return res.json();
}

// ── Tipos (igual que store.tsx) ────────────────────────────────
export type Driver = {
  id?: number;
  nombre: string;
  contacto: string;
  edad: number;
  antiguedad: string;
  camion: string;
  patente: string;
  itv: string;
  carnet: string;
  sicofisico: string;
};

export type Remito = {
  id: string;
  chofer_id: number;
  chofer_nombre?: string;
  origen: string;
  destino: string;
  fecha: string;
  estado: string;
  facturado: number;
  mercaderia: string;
};

export type Categoria = "Combustible" | "Viáticos" | "Mantenimiento" | "Peajes" | "Otros";

export type Gasto = {
  id: string;
  remito_id: string;
  chofer_id: number;
  chofer_nombre?: string;
  categoria: Categoria;
  descripcion: string;
  monto: number;
  fecha: string;
  fotos: string[];
};

export type MetodoPago = "Efectivo" | "Cheque";

export type Pago = {
  id: string;
  chofer_id: number;
  chofer_nombre?: string;
  metodo: MetodoPago;
  monto: number;
  concepto: string;
  fecha_carga: string;
  fecha_disponible: string;
  referencia?: string;
};

// ── Choferes ───────────────────────────────────────────────────
export const api = {
  choferes: {
    list:   ()                          => request<Driver[]>("/choferes"),
    get:    (id: number)                => request<Driver>(`/choferes/${id}`),
    create: (data: Omit<Driver,"id">)   => request<Driver>("/choferes", { method:"POST", body:JSON.stringify(data) }),
    update: (id: number, data: Driver)  => request<Driver>(`/choferes/${id}`, { method:"PUT", body:JSON.stringify(data) }),
    remove: (id: number)                => request<{ok:boolean}>(`/choferes/${id}`, { method:"DELETE" }),
  },

  remitos: {
    list:   ()                                      => request<Remito[]>("/remitos"),
    create: (data: Omit<Remito,"id">)               => request<Remito>("/remitos", { method:"POST", body:JSON.stringify(data) }),
    update: (id: string, data: Partial<Remito>)     => request<Remito>(`/remitos/${id}`, { method:"PUT", body:JSON.stringify(data) }),
    remove: (id: string)                            => request<{ok:boolean}>(`/remitos/${id}`, { method:"DELETE" }),
  },

  gastos: {
    list:   ()                                  => request<Gasto[]>("/gastos"),
    create: (data: Omit<Gasto,"id">)            => request<Gasto>("/gastos", { method:"POST", body:JSON.stringify(data) }),
  },

  pagos: {
    list:   ()                                  => request<Pago[]>("/pagos"),
    create: (data: Omit<Pago,"id"|"fecha_carga">) => request<Pago>("/pagos", { method:"POST", body:JSON.stringify(data) }),
    update: (id: string, data: Partial<Pago>)   => request<Pago>(`/pagos/${id}`, { method:"PUT", body:JSON.stringify(data) }),
    remove: (id: string)                        => request<{ok:boolean}>(`/pagos/${id}`, { method:"DELETE" }),
  },
};