package com.transfernotice.repository;

import com.transfernotice.entity.TransferInfo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransferInfoRepository extends JpaRepository<TransferInfo, Long> {
    
    Page<TransferInfo> findAllByOrderByCatchTimeDesc(Pageable pageable);
    
    @Query("SELECT t FROM TransferInfo t WHERE " +
           "(:schoolType IS NULL OR :schoolType = 'all' OR t.universityType = :schoolType) AND " +
           "(:major IS NULL OR t.major = :major) " +
           "ORDER BY t.catchTime DESC")
    Page<TransferInfo> findByFilters(@Param("schoolType") String schoolType,
                                    @Param("major") String major,
                                    Pageable pageable);
    
    List<TransferInfo> findTop8ByOrderByCatchTimeDesc();
    
    Optional<TransferInfo> findByUniqueKey(String uniqueKey);
    
    boolean existsByUniqueKey(String uniqueKey);
}
