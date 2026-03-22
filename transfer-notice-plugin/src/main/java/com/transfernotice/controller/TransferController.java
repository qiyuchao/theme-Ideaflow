package com.transfernotice.controller;

import com.transfernotice.dto.TransferInfoDTO;
import com.transfernotice.service.TransferInfoService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transfer")
@CrossOrigin(origins = "*")
public class TransferController {

    private final TransferInfoService service;

    public TransferController(TransferInfoService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getList(
            @RequestParam(required = false, defaultValue = "all") String schoolType,
            @RequestParam(required = false, defaultValue = "") String major,
            @RequestParam(required = false, defaultValue = "1") int page,
            @RequestParam(required = false, defaultValue = "20") int pageSize) {
        
        Page<TransferInfoDTO> pageInfo = service.getList(schoolType, major, page, pageSize);
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", pageInfo.getContent());
        result.put("total", pageInfo.getTotalElements());
        result.put("page", page);
        result.put("pageSize", pageSize);
        result.put("totalPages", pageInfo.getTotalPages());
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/latest")
    public ResponseEntity<Map<String, Object>> getLatest(
            @RequestParam(required = false, defaultValue = "8") int limit) {
        
        List<TransferInfoDTO> latest = service.getLatest(limit);
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", latest);
        result.put("total", latest.size());
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransferInfoDTO> getById(@PathVariable Long id) {
        TransferInfoDTO info = service.getById(id);
        if (info == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(info);
    }
}
