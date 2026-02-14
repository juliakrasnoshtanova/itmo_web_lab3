package org.example.persistence;

import javax.ejb.Stateless;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.util.List;

@Stateless
public class PointResultRepository {
    @PersistenceContext(unitName = "lab3PU")
    private EntityManager entityManager;

    public PointResultEntity save(PointResultEntity entity) {
        entityManager.persist(entity);
        return entity;
    }

    public List<PointResultEntity> findAllDesc() {
        return entityManager
                .createQuery("select p from PointResultEntity p order by p.id desc", PointResultEntity.class)
                .getResultList();
    }
}
