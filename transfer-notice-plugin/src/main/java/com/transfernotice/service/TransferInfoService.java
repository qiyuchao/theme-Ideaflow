package com.transfernotice.service;

import com.transfernotice.dto.TransferInfoDTO;
import com.transfernotice.entity.TransferInfo;
import com.transfernotice.repository.TransferInfoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransferInfoService {

    private final TransferInfoRepository repository;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public TransferInfoService(TransferInfoRepository repository) {
        this.repository = repository;
    }

    public Page<TransferInfoDTO> getList(String schoolType, String major, int page, int pageSize) {
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<TransferInfo> pageInfo = repository.findByFilters(schoolType, major, pageable);
        return pageInfo.map(this::toDTO);
    }

    public List<TransferInfoDTO> getLatest(int limit) {
        List<TransferInfo> list = repository.findTop8ByOrderByCatchTimeDesc();
        if (list.size() > limit) {
            list = list.subList(0, limit);
        }
        return list.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public TransferInfoDTO getById(Long id) {
        return repository.findById(id).map(this::toDTO).orElse(null);
    }

    @Transactional
    public TransferInfo save(TransferInfo info) {
        return repository.save(info);
    }

    public boolean exists(String uniqueKey) {
        return repository.existsByUniqueKey(uniqueKey);
    }

    private TransferInfoDTO toDTO(TransferInfo entity) {
        TransferInfoDTO dto = new TransferInfoDTO();
        dto.setId(entity.getId());
        dto.setUniversity(entity.getUniversity());
        dto.setUniversityType(entity.getUniversityType());
        dto.setMajor(entity.getMajor());
        dto.setEnrollment(entity.getEnrollment());
        dto.setAdmitted(entity.getAdmitted());
        dto.setDifference(entity.getDifference());
        dto.setPriority(entity.getPriority());
        dto.setSourceUrl(entity.getSourceUrl());
        dto.setPublishTime(entity.getPublishTime() != null ? entity.getPublishTime().format(FORMATTER) : null);
        dto.setCatchTime(entity.getCatchTime() != null ? entity.getCatchTime().format(FORMATTER) : null);
        return dto;
    }
}
