package com.transfernotice.service;

import com.transfernotice.entity.TransferInfo;
import com.transfernotice.entity.University;
import com.transfernotice.repository.UniversityRepository;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SpiderService {

    private static final Logger logger = LoggerFactory.getLogger(SpiderService.class);
    
    private final UniversityRepository universityRepository;
    private final TransferInfoService transferInfoService;
    
    private static final Map<String, String> MAJOR_MAPPING = new ConcurrentHashMap<>();
    
    static {
        MAJOR_MAPPING.put("机械工程", "mechanical");
        MAJOR_MAPPING.put("车辆工程", "vehicle");
        MAJOR_MAPPING.put("材料科学", "materials");
        MAJOR_MAPPING.put("材料工程", "materials");
        MAJOR_MAPPING.put("力学", "mechanics");
        MAJOR_MAPPING.put("能源动力", "energy");
        MAJOR_MAPPING.put("精密仪器", "precision");
        MAJOR_MAPPING.put("航空航天", "aerospace");
        MAJOR_MAPPING.put("航空宇航科学与技术", "aerospace");
        MAJOR_MAPPING.put("计算机科学与技术", "computer");
        MAJOR_MAPPING.put("电子信息", "electronic");
        MAJOR_MAPPING.put("自动化", "automation");
        MAJOR_MAPPING.put("化学工程", "chemical");
        MAJOR_MAPPING.put("生物医学工程", "biomedical");
        MAJOR_MAPPING.put("土木工程", "civil");
    }

    public SpiderService(UniversityRepository universityRepository, TransferInfoService transferInfoService) {
        this.universityRepository = universityRepository;
        this.transferInfoService = transferInfoService;
    }

    public void crawlAllUniversities() {
        List<University> universities = universityRepository.findByActiveTrue();
        for (University university : universities) {
            try {
                crawlUniversity(university);
                Thread.sleep(2000);
            } catch (Exception e) {
                logger.error("Failed to crawl university: {}", university.getName(), e);
            }
        }
    }

    public void crawlUniversity(University university) throws IOException {
        logger.info("Crawling: {}", university.getGraduateSchoolUrl());
        
        Document doc = Jsoup.connect(university.getGraduateSchoolUrl())
                .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
                .timeout(30000)
                .get();

        List<TransferInfo> transferInfos = parseTransferInfo(doc, university);
        
        for (TransferInfo info : transferInfos) {
            if (!transferInfoService.exists(info.getUniqueKey())) {
                transferInfoService.save(info);
                logger.info("Saved: {} - {}", info.getUniversity(), info.getMajor());
            }
        }
    }

    private List<TransferInfo> parseTransferInfo(Document doc, University university) {
        List<TransferInfo> result = new ArrayList<>();
        
        Elements tables = doc.select("table");
        for (Element table : tables) {
            Elements rows = table.select("tbody tr");
            for (Element row : rows) {
                try {
                    Elements cells = row.select("td");
                    if (cells.size() >= 3) {
                        String major = cells.get(0).text().trim();
                        String enrollmentStr = cells.get(1).text().trim();
                        String admittedStr = cells.get(2).text().trim();
                        
                        String majorCode = MAJOR_MAPPING.getOrDefault(major, "other");
                        
                        Integer enrollment = parseNumber(enrollmentStr);
                        Integer admitted = parseNumber(admittedStr);
                        
                        if (enrollment != null && admitted != null && enrollment > 0) {
                            TransferInfo info = new TransferInfo(
                                    university.getName(),
                                    university.getType(),
                                    majorCode,
                                    enrollment,
                                    admitted,
                                    university.getGraduateSchoolUrl()
                            );
                            result.add(info);
                        }
                    }
                } catch (Exception e) {
                    logger.debug("Failed to parse row: {}", e.getMessage());
                }
            }
        }
        
        return result;
    }

    private Integer parseNumber(String str) {
        if (str == null || str.trim().isEmpty()) {
            return null;
        }
        String cleaned = str.replaceAll("[^0-9]", "");
        if (cleaned.isEmpty()) {
            return null;
        }
        try {
            return Integer.parseInt(cleaned);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public void initializeUniversities() {
        if (universityRepository.count() > 0) {
            logger.info("Universities already initialized");
            return;
        }

        List<University> universities = new ArrayList<>();

        String[] top985 = {
            "北京大学", "清华大学", "复旦大学", "上海交通大学", "浙江大学",
            "南京大学", "中国人民大学", "北京航空航天大学", "北京理工大学", "西安交通大学",
            "哈尔滨工业大学", "同济大学", "北京师范大学", "武汉大学", "华中科技大学",
            "中山大学", "四川大学", "东南大学", "天津大学", "中南大学",
            "山东大学", "厦门大学", "吉林大学", "华南理工大学", "电子科技大学",
            "重庆大学", "西北工业大学", "中国科学技术大学", "兰州大学", "大连理工大学",
            "北京交通大学", "北京工业大学", "北京科技大学", "北京化工大学", "北京邮电大学",
            "华北电力大学", "北京外国语大学", "对外经济贸易大学", "北京林业大学", "中国传媒大学",
            "中国农业大学", "东北师范大学", "哈尔滨工程大学", "华东理工大学", "东华大学",
            "上海大学", "上海财经大学", "上海外国语大学", "苏州大学", "南京航空航天大学",
            "南京理工大学", "中国药科大学", "南京师范大学", "安徽大学", "合肥工业大学",
            "福州大学", "南昌大学", "武汉理工大学", "华中师范大学", "湖南师范大学",
            "暨南大学", "华南师范大学", "广西大学", "海南大学", "云南大学",
            "贵州大学", "西北大学", "西安电子科技大学", "长安大学", "辽宁大学",
            "东北大学", "延边大学", "东北林业大学", "东北农业大学", "哈尔滨理工大学",
            "东北石油大学", "黑龙江大学", "南京工业大学", "南京邮电大学", "南京信息工程大学",
            "南京医科大学", "南京中医药大学", "中国矿业大学", "河海大学", "江南大学",
            "江苏大学", "南京农业大学", "浙江工业大学", "浙江理工大学", "杭州电子科技大学",
            "浙江师范大学", "宁波大学", "安徽工业大学", "安徽理工大学", "安徽农业大学",
            "安徽医科大学", "福州农林大学", "华侨大学", "福建师范大学", "福建医科大学",
            "华东交通大学", "江西理工大学", "江西师范大学", "山东科技大学", "山东师范大学",
            "济南大学", "聊城大学", "河南大学", "河南理工大学", "河南科技大学",
            "河南师范大学", "河南农业大学", "武汉科技大学", "武汉工程大学", "武汉纺织大学",
            "长江大学", "三峡大学", "中南民族大学", "湖北大学", "湖北工业大学",
            "武汉轻工业大学", "湘潭大学", "湖南大学", "长沙理工大学", "湖南农业大学",
            "中南林业科技大学", "南华大学", "广东工业大学", "汕头大学", "深圳大学",
            "华南农业大学", "广州医科大学", "广州中医药大学", "南方医科大学", "桂林电子科技大学",
            "桂林理工大学", "广西医科大学", "昆明理工大学", "云南师范大学", "云南农业大学",
            "西北农林科技大学", "西安建筑科技大学", "西安理工大学", "兰州交通大学", "兰州理工大学",
            "青海大学", "青海师范大学", "新疆大学", "石河子大学", "宁夏大学", "宁夏医科大学",
            "内蒙古大学", "内蒙古工业大学", "内蒙古农业大学", "内蒙古师范大学"
        };

        for (String name : top985) {
            if (!universityRepository.existsByName(name)) {
                String url = generateGraduateSchoolUrl(name);
                universities.add(new University(name, name.contains("大学") && isTopUniversity(name) ? "985" : "211", url));
            }
        }

        universityRepository.saveAll(universities);
        logger.info("Initialized {} universities", universities.size());
    }

    private boolean isTopUniversity(String name) {
        String[] top = {"北京", "清华", "复旦", "上海交通", "浙江", "南京", "人民", "航空", "理工", "西安交通", "哈尔滨工业", "同济", "北京师范", "武汉", "华中科技", "中山", "四川", "东南", "天津", "中南", "山东", "厦门", "吉林", "华南理工", "电子科技", "重庆", "西北工业", "中国科学技术", "兰州", "大连理工"};
        for (String t : top) {
            if (name.contains(t)) return true;
        }
        return false;
    }

    private String generateGraduateSchoolUrl(String universityName) {
        String domain = universityName.replace("大学", "").replace("学院", "");
        return "https://yz.chsi.com.cn/sch/search.do?start=0&西南&ytlen=10&sch=" + java.net.URLEncoder.encode(universityName);
    }
}
