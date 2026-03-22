package com.transfernotice.service;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class CrawlScheduler {

    private static final Logger logger = LoggerFactory.getLogger(CrawlScheduler.class);
    
    private final SpiderService spiderService;

    public CrawlScheduler(SpiderService spiderService) {
        this.spiderService = spiderService;
    }

    @PostConstruct
    public void init() {
        logger.info("Initializing universities data...");
        spiderService.initializeUniversities();
    }

    @Scheduled(fixedRateString = "${crawl.interval:1800000}")
    public void scheduledCrawl() {
        logger.info("Starting scheduled crawl...");
        try {
            spiderService.crawlAllUniversities();
            logger.info("Scheduled crawl completed");
        } catch (Exception e) {
            logger.error("Scheduled crawl failed", e);
        }
    }
}
