import { useCallback, useMemo, useState } from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';
import { Link, useLoaderData, useSearchParams } from 'react-router-dom';
import Calendario from '../../components/Calendario.jsx';
import { TituloAdmin } from '../../components/Layouts.jsx';
import { EstadoBadge, Foto } from '../../components/ui.jsx';
import { NumeroAnimado } from '../../hooks/useAnimacion.jsx';
import { useReloj } from '../../hooks/useTiempoReal';
import { estaActiva, mesasLibres, TODAS_LAS_HORAS, aMinutos } from '../../utils/conflictos';
import { fechaCorta, hoyISO } from '../../utils/fechas';

export default function AdminCalendario() {
  const { fecha, resumen, reservas, mesas } = useLoaderData();
  const [, setParams] = useSearchParams();
  const [semana, setSemana] = useState(false);
  const ahora = useReloj(60000);

  const irA = useCallback((f) => setParams({ fecha: f }), [setParams]);
  const cambiarMes = useCallback((mes) => setParams({ fecha: `${mes}-01` }), [setParams]);

  // Indicadores del día (solo se recalculan cuando cambian las reservas)
  const kpi = useMemo(() => {
    const activas = reservas.filter(estaActiva);
    const minutos = ahora.getHours() * 60 + ahora.getMinutes();
    const proximaHora = fecha === hoyISO()
      ? TODAS_LAS_HORAS.find((h) => aMinutos(h) >= minutos - 15) ?? TODAS_LAS_HORAS.at(-1)
      : '20:00';
    return {
      reservas: activas.length,
      personas: activas.reduce((s, r) => s + r.personas, 0),
      pendientes: activas.filter((r) => r.estado === 'pendiente').length,
      proximaHora,
      libres: mesasLibres({ fecha, hora: proximaHora, personas: 1 }, mesas, reservas).length,
      lista: activas.slice(0, 6),
    };
  }, [reservas, mesas, fecha, ahora]);

  return (
    <>
      <TituloAdmin>Calendario</TituloAdmin>
      <div className="row g-4">
        <div className="col-xl-8">
          <div className="tarjeta">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <Button variant="link" className="p-0" onClick={() => irA(hoyISO())}>Ir a hoy</Button>
              <ButtonGroup size="sm">
                <Button variant={semana ? 'primary' : 'outline-secondary'} onClick={() => setSemana(true)}>Semana</Button>
                <Button variant={!semana ? 'primary' : 'outline-secondary'} onClick={() => setSemana(false)}>Mes</Button>
              </ButtonGroup>
            </div>
            <Calendario modo="admin" mes={resumen.mes} valor={fecha} onElegir={irA} onCambiarMes={cambiarMes} conteo={resumen.dias} semana={semana} />
            <div className="d-flex gap-3 small text-secondary mt-3 flex-wrap">
              <span><i className="dot carga-baja" /> Pocas</span><span><i className="dot carga-media" /> Media</span><span><i className="dot carga-alta" /> Día lleno</span>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="tarjeta p-0 overflow-hidden">
            <Foto src="reserva.jpg" ratio="21x9" />
            <div className="p-3">
              <h2 className="h5 fw-bold mb-3">{fechaCorta(fecha)}{fecha === hoyISO() && ' · Hoy'}</h2>
              <div className="row text-center g-2 mb-3">
                <div className="col-4"><div className="kpi"><NumeroAnimado key={`r${kpi.reservas}`} valor={kpi.reservas} /></div><small className="text-secondary">reservas</small></div>
                <div className="col-4"><div className="kpi"><NumeroAnimado key={`p${kpi.personas}`} valor={kpi.personas} /></div><small className="text-secondary">personas</small></div>
                <div className="col-4"><div className="kpi"><NumeroAnimado key={`l${kpi.libres}`} valor={kpi.libres} /></div><small className="text-secondary">mesas libres a las {kpi.proximaHora}</small></div>
              </div>
              {kpi.pendientes > 0 && <p className="small text-warning-emphasis mb-2">{kpi.pendientes} reserva(s) pendiente(s) de confirmar</p>}
              <ul className="list-unstyled mb-3">
                {kpi.lista.length === 0 && <li className="text-secondary py-2 border-top">Sin reservas este día.</li>}
                {kpi.lista.map((r, i) => {
                  const mesa = mesas.find((m) => m.id === r.mesaId);
                  return (
                    <li key={r.id} className="fila-dia d-flex justify-content-between align-items-center py-2 border-top" style={{ '--i': i }}>
                      <Link to={`/admin/reservas/${r.id}`} className="text-reset text-decoration-none">
                        <strong>{r.hora} · Mesa {mesa?.numero}</strong><br /><small className="text-secondary">{r.cliente.nombre} · {r.personas} pers.</small>
                      </Link>
                      <EstadoBadge estado={r.estado} />
                    </li>
                  );
                })}
              </ul>
              <Button as={Link} to={`/admin/dia?fecha=${fecha}`} variant="outline-primary" className="w-100">Ver línea de tiempo del día</Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
