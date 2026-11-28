package com.courier.repository;

import com.courier.model.PackagingMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PackagingMaterialRepository extends JpaRepository<PackagingMaterial, Long> {
    List<PackagingMaterial> findByIsAvailableTrue();
}
