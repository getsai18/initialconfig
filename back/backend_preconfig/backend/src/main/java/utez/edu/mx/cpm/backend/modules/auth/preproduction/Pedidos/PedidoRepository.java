package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, String> {

    Page<Pedido> findByCliente_Id(String clienteId, Pageable pageable);

    Page<Pedido> findByIdContainingIgnoreCase(String q, Pageable pageable);

    @Query("select p from Pedido p where p.cliente.id = :clienteId " +
            "and (:q is null or lower(p.id) like lower(concat('%', :q, '%')))")
    Page<Pedido> search(@Param("clienteId") String clienteId, @Param("q") String q, Pageable pageable);

    long countByCliente_Id(String clienteId);

    /**
     * Alimenta la pantalla "Equipos" del Gestor: cada cliente con sus totales
     * de pedido. Excluye clientes con estado='eliminado' — sin este filtro
     * seguían apareciendo en el listado (Cliente.estado no se validaba aquí).
     */
    @Query(value = "select c.id as id, c.nombre as nombre, c.vendor as vendor, c.informacion as informacion, " +
            "count(p.id) as totalPedidos, max(p.fecha) as ultimoPedido " +
            "from Cliente c left join Pedido p on p.cliente = c " +
            "where lower(c.estado) <> 'eliminado' " +
            "and (:q is null or lower(c.nombre) like lower(concat('%', :q, '%')) or lower(c.vendor) like lower(concat('%', :q, '%'))) " +
            "group by c.id, c.nombre, c.vendor, c.informacion",
            countQuery = "select count(c) from Cliente c " +
                    "where lower(c.estado) <> 'eliminado' " +
                    "and (:q is null or lower(c.nombre) like lower(concat('%', :q, '%')) or lower(c.vendor) like lower(concat('%', :q, '%')))")
    Page<ClienteResumenProjection> resumenClientes(@Param("q") String q, Pageable pageable);
}
