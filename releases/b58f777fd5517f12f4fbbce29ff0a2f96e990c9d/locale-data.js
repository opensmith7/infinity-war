'use strict';

// Korean source | English | Simplified Chinese | Japanese
const gameTranslations = `
언어|Language|语言|言語
전체 음소거|Mute all audio|静音全部声音|すべてミュート
전체 음소거 해제|Unmute all audio|取消全部静音|ミュート解除
인피니티워|Infinity War|无限战争|インフィニティ・ウォー
인피니티워 · Infinity War|Infinity War|无限战争|インフィニティ・ウォー
New|New|新游戏|ニューゲーム
Load|Load|载入|ロード
버전|Version|版本|バージョン
게임 버전|Game version|游戏版本|ゲームバージョン
로컬 빌드|Local build|本地版本|ローカルビルド
화면을 누르면 음악이 재생됩니다|Tap to play music|点击播放音乐|画面を押すと音楽が流れます
작전 로비|Campaign lobby|战役大厅|作戦ロビー
로비 닫기|Close lobby|关闭大厅|ロビーを閉じる
참가 진영 수|Number of factions|参战阵营数|参加陣営数
참가 슬롯|Player slots|参战席位|参加枠
아군|Allies|友军|味方
적군|Enemies|敌军|敵軍
컴퓨터 1|CPU 1|电脑 1|CPU 1
컴퓨터 2|CPU 2|电脑 2|CPU 2
컴퓨터 3|CPU 3|电脑 3|CPU 3
2파전|2 factions|2 方交战|2 陣営戦
3파전|3 factions|3 方交战|3 陣営戦
4파전|4 factions|4 方交战|4 陣営戦
랜덤|Random|随机|ランダム
무작위|Random|随机|ランダム
랜덤 진영|Random faction|随机阵营|ランダム陣営
닫힘|Closed|已关闭|閉鎖
작전 시작|Start campaign|开始战役|作戦開始
저장 없음|No saved games|没有存档|セーブデータなし
저장된 작전|Saved campaigns|战役存档|作戦セーブ
최근 작전|Latest campaign|最近的战役|最新の作戦
보관된 이전 작전|Archived campaign|归档战役|保管済みの作戦
저장 목록 닫기|Close saves|关闭存档列表|セーブ一覧を閉じる
닫기|Close|关闭|閉じる
취소|Cancel|取消|キャンセル
전장|Battlefield|战场|戦場
전장으로|Return to field|返回战场|戦場へ戻る
전장 보기|View battlefield|查看战场|戦場を見る
육각형 전장|Hex battlefield|六角格战场|ヘックス戦場
작전|Campaign|战役|作戦
세력|Factions|阵营|陣営
현황|Status|概况|状況
상태|Status|状态|状態
턴 종료|End turn|结束回合|ターン終了
다음 아군|Next ally|下一友军|次の味方
다음 아군 · N|Next ally · N|下一友军 · N|次の味方 · N
다음 증원|Next site|下一增援点|次の増援拠点
다음 생산 거점의 증원 편성|Next production site|下一生产据点|次の生産拠点
자동|Auto|自动|自動
자동 진행|Auto play|自动推进|自動進行
직접 지휘|Manual|手动指挥|手動指揮
자동 진행 켜기 또는 정지|Toggle auto play|切换自动推进|自動進行の切替
상세|Details|详情|詳細
선택 요약|Selection summary|所选摘要|選択の概要
선택 세부 정보|Selection details|所选详情|選択の詳細
선택 세부 정보 닫기|Close selection details|关闭所选详情|選択の詳細を閉じる
선택 유닛 삽화|Selected unit artwork|所选单位插画|選択ユニットのイラスト
유닛 체력|Unit health|单位生命值|ユニットの体力
병력|Strength|兵力|兵力
체력|HP|生命值|体力
이동|Move|移动|移動
공격|Attack|攻击|攻撃
공격측|Attacker|攻击方|攻撃側
방어측|Defender|防御方|防御側
선공 부대|Attacking unit|先攻部队|先攻部隊
방어 부대|Defending unit|防御部队|防御部隊
교전|Engagement|交战|交戦
반격|Counterattack|反击|反撃
점령|Capture|占领|占領
회복|Repair|恢复|回復
흡수|Merge|合并|合流
전달|Transfer|转交|譲渡
승급|Promote|晋升|昇進
회유|Persuade|劝降|説得
흡혈|Drain|吸血|吸血
지원|Support|支援|支援
정찰|Scout|侦察|偵察
상륙|Landing|登陆|上陸
생산|Produce|生产|生産
자동 생산|Auto production|自动生产|自動生産
생산 닫기|Close production|关闭生产|生産を閉じる
증원 편성|Reinforcements|增援编组|増援編成
증원 편성 열기|Open reinforcements|打开增援编组|増援編成を開く
유닛 제거|Remove unit|移除单位|ユニット除去
제거 확정|Confirm removal|确认移除|除去を確定
부대|Squad|小队|部隊
부대 관리|Squads|小队管理|部隊管理
부대 관리 닫기|Close squads|关闭小队管理|部隊管理を閉じる
아군 편성|Roster|友军编成|味方編成
아군 부대 목록|Allied roster|友军部队列表|味方部隊一覧
편성 닫기|Close roster|关闭编成|編成を閉じる
소속 부대|Assigned squad|所属小队|所属部隊
배정 부대|Assign squad|分配小队|部隊を割り当て
관리할 부대|Squad to command|指挥小队|指揮する部隊
목표 진영|Target faction|目标阵营|目標陣営
위치 사수|Hold position|坚守阵地|位置を死守
명령|Orders|命令|命令
선택 명령|Selection commands|所选指令|選択コマンド
아군 명령|Allied commands|友军指令|味方コマンド
전장 명령|Battlefield commands|战场指令|戦場コマンド
남은 행동|Actions left|剩余行动|残り行動
전황 정보|Battle report|战况信息|戦況情報
이전 전황|Previous report|上一条战报|前の戦況
전황 접기|Collapse report|收起战报|戦況を折りたたむ
지도 확대|Zoom in|放大地图|地図を拡大
지도 축소|Zoom out|缩小地图|地図を縮小
지도 배율|Map zoom|地图缩放|地図倍率
전체 화면|Full map|全图|全体マップ
전체 지도에서 이동|Pan with the overview map|从全图移动视角|全体マップで移動
지도와 설정 접기|Collapse map and settings|收起地图和设置|地図と設定を折りたたむ
선택 위치|Focus selection|定位所选|選択位置へ
선택 위치 · V|Focus selection · V|定位所选 · V|選択位置へ · V
설정|Settings|设置|設定
도움말과 설정|Help and settings|帮助与设置|ヘルプと設定
설정 · 조작|Settings · Controls|设置 · 操作|設定・操作
설정 닫기|Close settings|关闭设置|設定を閉じる
작전 관리|Campaign management|战役管理|作戦管理
저장|Save|保存|セーブ
불러오기|Load|载入|ロード
타이틀로|Return to title|返回标题|タイトルへ
새 작전|New campaign|新战役|新規作戦
일반 작전 새로 시작|Start a new campaign|开始新战役|作戦を新規開始
현재 작전 다시 시작|Restart campaign|重新开始战役|現在の作戦を再開
저장된 턴 이어하기|Resume saved turn|继续已保存的回合|保存ターンから再開
빠른 진행|Fast play|快速推进|高速進行
교전 연출 속도|Battle animation speed|交战动画速度|交戦演出速度
교전 연출 속도 변경|Change battle speed|更改交战速度|交戦速度を変更
0.5× · 느리게|0.5× · Slow|0.5× · 慢|0.5×・低速
1× · 보통|1× · Normal|1× · 普通|1×・標準
2× · 빠르게|2× · Fast|2× · 快|2×・高速
효과음 볼륨|Sound effects volume|音效音量|効果音の音量
배경음악 볼륨|Music volume|背景音乐音量|BGMの音量
조작|Controls|操作|操作
특수 유닛|Signature units|特殊单位|専用特別ユニット
일반 유닛|Standard units|普通单位|一般ユニット
고유 유닛|Unique units|专属单位|固有ユニット
전략 작전|Strategy campaign|战略战役|戦略作戦
보물 상자와 장비|Treasure and gear|宝箱与装备|宝箱と装備
보물 상자|Treasure chest|宝箱|宝箱
장비|Gear|装备|装備
장비 확인 중…|Revealing gear…|正在揭晓装备…|装備を確認中…
장비 포기|Discard gear|放弃装备|装備を放棄
부스트팩|Booster packs|补充包|ブースターパック
부스트팩 닫기|Close booster packs|关闭补充包|ブースターパックを閉じる
1팩 개봉|Open 1 pack|开启 1 包|1パック開封
한 번에 개봉|Open all|全部开启|まとめて開封
보너스 카드|Bonus card|奖励卡牌|ボーナスカード
보너스 카드 펼치기|Reveal bonus cards|翻开奖励卡牌|ボーナスカードを開く
보너스 증원|Bonus reinforcement|奖励增援|ボーナス増援
선택한 유닛 배치|Deploy selected unit|部署所选单位|選択ユニットを配置
보너스 포기|Skip bonus|放弃奖励|ボーナスを放棄
해금 목록 · 개봉 확률|Unlocks · Drop rates|解锁列表 · 开包概率|解放一覧・排出率
해금과 생산 계급은 유지됩니다|Unlocks and production ranks are kept|已解锁单位和生产军衔将保留|解放と生産階級は維持されます
작전 도전|Campaign challenge|战役挑战|作戦チャレンジ
다시 도전|Retry challenge|再次挑战|再挑戦
도전 목표|Challenge objective|挑战目标|チャレンジ目標
도전 시작|Start challenge|开始挑战|チャレンジ開始
도전 닫기|Close challenge|关闭挑战|チャレンジを閉じる
도전 이어하기|Resume challenge|继续挑战|チャレンジを再開
초반 목표|Opening objective|开局目标|序盤の目標
거점 선점|Secure outposts|抢占据点|拠点を先取
전선 확장|Expand the front|扩展战线|戦線を拡大
대치|Standoff|对峙|対峙
중립|Neutral|中立|中立
지상|Ground|地面|地上
공중|Air|空中|空中
해상|Sea|海上|海上
본부|HQ|总部|司令部
평지|Plains|平原|平地
숲|Forest|森林|森林
산맥|Mountains|山脉|山脈
고지|High ground|高地|高地
강|River|河流|川
호수|Lake|湖泊|湖
보급창|Supply depot|补给站|補給所
상장 회사|Listed company|上市公司|上場企業
일반 회사|Company|普通公司|一般企業
쇼핑몰|Shopping mall|购物中心|ショッピングモール
항구|Port|港口|港
비행장|Airfield|机场|飛行場
수로 공사 지점|Canal site|运河施工点|水路工事地点
수로|Canal|运河|水路
가교 지점|Bridge site|架桥点|架橋地点
다리|Bridge|桥梁|橋
마을|Town|城镇|町
바다|Sea|海洋|海
모래사장|Beach|沙滩|砂浜
벡터 본부|Vector HQ|矢量总部|ベクター司令部
베일 본부|Veil HQ|帷幕总部|ヴェイル司令部
노바 본부|Nova HQ|新星总部|ノヴァ司令部
오닉스 본부|Onyx HQ|缟玛瑙总部|オニキス司令部
보병|Infantry|步兵|歩兵
전차|Tank|坦克|戦車
포병|Artillery|炮兵|砲兵
전투기|Fighter|战斗机|戦闘機
중공격 헬기|Heavy attack helicopter|重型攻击直升机|重攻撃ヘリ
경비정|Patrol boat|巡逻艇|哨戒艇
상륙함|Landing ship|登陆舰|揚陸艦
정찰차|Recon vehicle|侦察车|偵察車
대전차 보병|Anti-tank infantry|反坦克步兵|対戦車歩兵
공병|Engineer|工兵|工兵
박격포반|Mortar squad|迫击炮小队|迫撃砲班
구난차|Recovery vehicle|抢修车|回収車
수송 장갑차|Armored transport|装甲运输车|装甲輸送車
로켓 포병|Rocket artillery|火箭炮兵|ロケット砲兵
대공차|Anti-air vehicle|防空车|対空車
공격기|Attack aircraft|攻击机|攻撃機
스텔스 전투기|Stealth fighter|隐形战斗机|ステルス戦闘機
전술 폭격기|Tactical bomber|战术轰炸机|戦術爆撃機
대형 스텔스 폭격기|Heavy stealth bomber|重型隐形轰炸机|大型ステルス爆撃機
해상 초계기|Maritime patrol aircraft|海上巡逻机|海上哨戒機
요격기|Interceptor|截击机|迎撃機
정찰 드론|Recon drone|侦察无人机|偵察ドローン
수송기|Transport aircraft|运输机|輸送機
구난 헬기|Rescue helicopter|救援直升机|救難ヘリ
수송 헬기|Transport helicopter|运输直升机|輸送ヘリ
구축함|Destroyer|驱逐舰|駆逐艦
잠수함|Submarine|潜艇|潜水艦
항공모함|Aircraft carrier|航空母舰|航空母艦
드래곤|Dragon|巨龙|ドラゴン
균열 거수|Rift Colossus|裂隙巨兽|裂界の巨獣
신|Deity|神|神
광휘 장갑병|Radiant Sentinel|辉光装甲兵|光輝装甲兵
궤도 재벌 제르칸|Orbital Tycoon Zherkan|轨道财阀泽尔坎|軌道財閥ゼルカン
산타클로스|Santa Claus|圣诞老人|サンタクロース
요정 사절|Fairy Emissary|妖精使节|妖精の使節
드래곤나이트|Dragon Knight|龙骑士|ドラゴンナイト
손오공|Sun Wukong|孙悟空|孫悟空
손오공 분신|Wukong Clone|孙悟空分身|孫悟空の分身
대천사 미카엘|Archangel Michael|大天使米迦勒|大天使ミカエル
선생님|Teacher|老师|先生
뱀파이어|Vampire|吸血鬼|ヴァンパイア
램프의 지니|Genie of the Lamp|神灯精灵|ランプのジーニー
용|Dragons|龙族|竜族
인간|Humans|人类|人間
거수|Beasts|巨兽|巨獣
요정|Fairies|妖精|妖精
외계|Aliens|外星|異星
용족|Dragons|龙族|竜族
이병|Private|列兵|二等兵
일병|Private First Class|上等兵|一等兵
상병|Corporal|下士|上等兵
병장|Sergeant|中士|兵長
하사|Staff Sergeant|上士|軍曹
중사|Sergeant First Class|一级上士|一等軍曹
상사|Master Sergeant|高级军士|曹長
소위|Second Lieutenant|少尉|少尉
중위|First Lieutenant|中尉|中尉
대위|Captain|上尉|大尉
소령|Major|少校|少佐
중령|Lieutenant Colonel|中校|中佐
대령|Colonel|上校|大佐
커먼|Common|普通|コモン
언커먼|Uncommon|罕见|アンコモン
레어|Rare|稀有|レア
에픽|Epic|史诗|エピック
유니크|Unique|独特|ユニーク
레전더리|Legendary|传说|レジェンダリー
완충 내피|Impact liner|缓冲内衬|衝撃吸収ライナー
경량 구동기|Lightweight drive|轻型驱动器|軽量駆動機
흡수 코어|Siphon core|吸收核心|吸収コア
반응 장갑|Reactive armor|反应装甲|反応装甲
과급 코일|Overcharge coil|增压线圈|過給コイル
질주 모듈|Sprint module|疾驰模块|疾走モジュール
위상 프리즘|Phase prism|相位棱镜|位相プリズム
철벽 오브|Bastion orb|铁壁宝珠|鉄壁のオーブ
천공의 날개|Skyborne wings|天空之翼|天空の翼
별을 가르는 검|Starcleaver|裂星之剑|星を裂く剣
내 턴|Your turn|你的回合|自分のターン
종료|Ended|结束|終了
가능|Ready|就绪|行動可
대기|Waiting|待命|待機
행동 가능|Ready to act|可以行动|行動可能
행동 종료|Action spent|行动结束|行動終了
행동 완료|Action spent|行动结束|行動済み
공격·지원|Attack / support|攻击／支援|攻撃・支援
궤도 마비|Orbital lockdown|轨道瘫痪|軌道封鎖
램프 상태|Lamp form|神灯状态|ランプ状態
재장전 중|Reloading|正在装填|リロード中
이동력|Movement|移动力|移動力
무제한 순간이동|Unlimited teleportation|无限距离传送|無制限テレポート
병과|Domain|兵种|兵種
사거리|Range|射程|射程
태세|Stance|姿态|態勢
계급|Rank|军衔|階級
궤도|Orbit|轨道|軌道
발사 준비|Ready to launch|准备发射|発射準備完了
소환|Summons|召唤|召喚
고지 공격|Elevation attack|高地攻击|高地攻撃
고지 방어|Elevation defense|高地防御|高地防御
방어|Defense|防御|防御
이동 비용|Movement cost|移动消耗|移動コスト
턴 수입|Turn income|回合收入|ターン収入
휴면|Dormant|休眠|休眠
램프 휴면|Dormant lamp|休眠神灯|休眠ランプ
한 번 점령|One capture|占领一次|1回で占領
이번 턴 무료 보상|Free turn reward|本回合免费奖励|今ターンの無料報酬
장착할 아군 선택|Choose an ally to equip|选择装备的友军|装備する味方を選択
미개봉|Sealed|未开启|未開封
개봉할 팩 없음|No packs to open|没有可开启的补充包|開封できるパックなし
연속 개봉 중|Opening packs…|正在连续开启…|連続開封中…
일반|Standard|普通|一般
고유|Unique|专属|固有
특수|Signature|特殊|特別
특수 유닛 승급|Signature promotion|特殊单位晋升|特別ユニット昇進
생산 계급 승급|Production rank up|生产军衔提升|生産階級昇進
최고 계급|Maximum rank|最高军衔|最高階級
신규 유닛 해금|New unit unlocked|解锁新单位|新ユニット解放
보너스 유닛 배치|Bonus unit deployed|部署奖励单位|ボーナスユニット配置
Draw|Draw|平局|引き分け
Victory|Victory|胜利|勝利
Defeat|Defeat|失败|敗北
격파 예상|Likely destroyed|预计击破|撃破見込み
클릭하여 줍기|Click to pick up|点击拾取|クリックして拾う
보물 상자 열기|Open treasure chest|打开宝箱|宝箱を開ける
클릭하여 장비 획득|Click to collect gear|点击获取装备|クリックして装備を取得
지도 숫자 · 주는 피해 / 받는 반격|Map numbers · damage dealt / counter damage|地图数字 · 造成伤害／反击伤害|地図の数値・与ダメージ／反撃ダメージ
보병으로 적 본부를 점령하거나 적군을 전멸시키세요.|Capture enemy headquarters with infantry or eliminate opposing forces.|用步兵占领敌方总部，或歼灭敌军。|歩兵で敵司令部を占領するか、敵軍を全滅させてください。
위임 명령은 턴 종료 시 아군의 남은 행동으로 실행됩니다.|Delegated orders use remaining allied actions at the end of the turn.|回合结束时，委托命令使用友军剩余行动执行。|委任命令はターン終了時に味方の残り行動で実行されます。
살아남은 방어대는 사거리가 맞으면 반격합니다. 공격 대상에 마우스를 올리거나 키보드로 초점을 옮기면 예상 피해를 확인할 수 있습니다.|Defenders that survive counterattack if in range. Hover or focus a target to preview damage.|存活的防御部队会在射程内反击。悬停或聚焦目标可预览伤害。|生き残った防御側は射程内なら反撃します。対象にマウスを重ねるかフォーカスすると予想ダメージを確認できます。
아군 유닛을 선택한 뒤 ◇는 이동, ×는 공격입니다. 키보드는 Tab으로 전장에 들어가 방향키와 Enter를 사용합니다. N은 행동 가능한 아군, V는 선택 위치로 이동합니다. 부대 옆 초록 마름모는 행동 가능, ✓는 행동 완료입니다. 지도는 드래그로 이동하고 휠로 확대·축소합니다. 진영색 깃발은 보유 거점, 흰색 원은 중립 거점입니다. 일반 지형에는 소유권 표시가 없습니다.|Select an ally. ◇ marks moves and × marks attacks. Tab to the field, then use the arrows and Enter. N cycles ready allies and V centers the selection. Green diamonds mean ready, and ✓ means spent. Drag to pan and scroll to zoom. Colored flags mark owned sites and white circles mark neutral sites.|选中友军后，◇表示移动，×表示攻击。按 Tab 进入战场，再使用方向键和 Enter。N 切换待行动友军，V 定位所选。绿色菱形表示可行动，✓ 表示行动完毕。拖动平移，滚轮缩放。彩色旗帜表示已占领据点，白圈表示中立据点。|味方を選択すると◇は移動、×は攻撃です。Tabで戦場に移動し、矢印キーとEnterで操作します。Nで行動可能な味方、Vで選択位置へ移動します。緑のひし形は行動可能、✓は行動済みです。ドラッグで移動し、ホイールでズームします。陣営色の旗は保有拠点、白丸は中立拠点です。
초원 지대|Grasslands|草原地带|草原地帯
삼림 지대|Woodlands|森林地带|森林地帯
산악 지대|Highlands|山地|山岳地帯
내륙 분지|Inland basin|内陆盆地|内陸盆地
호수 지대|Lake country|湖泊地区|湖沼地帯
침수|Flooding|洪水|浸水
탈락|Eliminated|已淘汰|敗退
제르칸 지원|Zherkan support|泽尔坎援助|ゼルカン支援
생산비 50% 할인|50% production discount|生产费用减半|生産費用50%割引
차량에 추가 피해를 줍니다.|Deals bonus damage to vehicles.|对载具造成额外伤害。|車両に追加ダメージを与えます。
이동력 6으로 빠르게 이동하고, 3칸 안의 지상 은폐 유닛을 탐지합니다.|Moves up to 6 and detects concealed ground units within 3 hexes.|移动力为 6，可侦测 3 格内的隐蔽地面单位。|移動力6で、3マス以内の地上の隠密ユニットを探知します。
두 칸 떨어진 적의 지형 방어를 무시합니다.|Ignores terrain defense on targets two hexes away.|攻击两格外的目标时无视地形防御。|2マス先の敵の地形防御を無視します。
지상 폭격에 특화되어 있습니다. 수상함도 공격할 수 있습니다.|Specialized for ground strikes. Can also attack surface ships.|专长是对地轰炸，也能攻击水面舰艇。|対地爆撃に特化し、水上艦も攻撃できます。
1~2칸 안의 육해공 표적을 공격합니다. 지상·해상 표적은 주변 적에게도 6 피해를 줍니다.|Attacks land, sea, and air targets 1–2 hexes away. Ground or sea strikes deal 6 splash damage to nearby enemies.|攻击 1～2 格内的海陆空目标。攻击地面或海上目标时，对附近敌人造成 6 点溅射伤害。|1～2マスの陸海空の敵を攻撃します。地上・海上への攻撃は周囲の敵にも6ダメージを与えます。
인접한 지상·수상 표적을 강하게 타격하고 공중에는 잔해를 던집니다.|Delivers heavy blows to adjacent ground and surface targets and throws debris at air targets.|重击相邻地面和水面目标，并向空中目标投掷碎片。|隣接する地上・水上の敵を強打し、空中の敵には瓦礫を投げます。
세 칸까지 공격하고 거점을 점령합니다. 턴 종료 시 인접 아군을 2씩 회복합니다.|Attacks up to three hexes away and captures sites. Restores 2 HP to adjacent allies at turn end.|可攻击最远三格的目标并占领据点。回合结束时为相邻友军恢复 2 点生命值。|3マス先まで攻撃でき、拠点を占領します。ターン終了時に隣接する味方の体力を2回復します。
심판의 검으로 인접한 지상·공중 적을 공격합니다. 기본 위력은 대상의 계급에 따라 이병 1에서 5성 장군 18까지 계급당 1씩 증가합니다.|Judgment Blade strikes adjacent ground and air enemies. Base power rises by 1 per target rank, from 1 against a Private to 18 against a five-star General.|审判之剑攻击相邻地面和空中敌人。基础威力随目标军衔每级增加 1，从列兵的 1 到五星将军的 18。|審判の剣で隣接する地上・空中の敵を攻撃します。威力は対象の階級につき1上昇し、二等兵の1から5つ星将軍の18まで変化します。
진영별 보유 유닛과 생산 한도|Units and production cap by faction|各阵营单位数量与生产上限|陣営別の保有ユニットと生産上限
서든 데스 진행 중|Sudden death active|骤死阶段进行中|サドンデス進行中
서든 데스 예고|Sudden death warning|骤死阶段预警|サドンデス予告
침수 종료|Flooding ended|洪水结束|浸水終了
침수 끝|Flooding ended|洪水结束|浸水終了
점령 지시|Order capture|下令占领|占領を指示
발사 취소|Cancel launch|取消发射|発射を中止
위성 배치 취소|Cancel satellite placement|取消部署卫星|衛星配置を中止
궤도 개척|Orbital Expansion|轨道开拓|軌道開拓
분신 소환|Summon clone|召唤分身|分身召喚
방어측 반격|Defender counterattacks|防御方反击|防御側が反撃
공격측 공격|Attacker strikes|攻击方攻击|攻撃側が攻撃
공격측 선공|Attacker strikes first|攻击方先攻|攻撃側が先攻
보병을 선택해 인접한 빈 상륙함을 누르세요. 상륙함을 선택한 뒤 ⇄가 뜬 인접 모래사장에 보병을 내립니다.|Select infantry and click an empty adjacent landing ship. Then select the ship and disembark on an adjacent beach marked ⇄.|选择步兵并点击相邻的空登陆舰。再选择登陆舰，将步兵卸载到标有 ⇄ 的相邻沙滩。|歩兵を選んで隣接する空の揚陸艦を押します。揚陸艦を選び、⇄が表示された隣の砂浜に歩兵を降ろします。
빠른 진행에서는 적 턴의 교전을 전장에서 요약합니다. 교전이 열리면 오른쪽 위에서 연출 속도를 바꿀 수 있습니다.|Fast play summarizes enemy engagements on the map. During a battle animation, change its speed at the upper right.|快速推进会在地图上显示敌方回合的交战摘要。交战动画播放时可在右上角调整速度。|高速進行では敵ターンの交戦をマップに要約します。交戦画面の右上で演出速度を変更できます。
생산 비용은|Production cost:|生产费用：|生産費用：
입니다. 부스트팩 보너스로 무료 배치해도 첫 구매를 사용합니다.|. A free booster deployment also uses the first purchase.|。通过补充包奖励免费部署也会用掉首次购买优惠。|。ブースターパック報酬で無料配置した場合も初回購入扱いです。
광휘 장갑병은 거점을 점령하고 자기 턴 종료에 인접 아군을 체력 2씩 회복합니다.|The Radiant Sentinel captures sites and restores 2 HP to adjacent allies at the end of its turn.|辉光装甲兵可占领据点，并在己方回合结束时为相邻友军恢复 2 点生命值。|光輝装甲兵は拠点を占領し、自分のターン終了時に隣接する味方の体力を2回復します。
보병 계열을 중립·적 거점에 보내 점령을 지시하세요. 다음 아군 턴까지 같은 부대가 버티면 점령을 마칩니다. 진영당 골드는 최대 500 G까지 보유할 수 있으며 초과 수입은 버려집니다.|Send infantry to a neutral or enemy site and order a capture. Keep the same unit there until your next turn to secure it. Each faction can hold up to 500 G.|派步兵前往中立或敌方据点并下令占领。同一单位坚守至下个己方回合即可完成占领。每个阵营最多持有 500 G。|歩兵を中立・敵拠点に送り占領を指示します。同じ部隊が次の味方ターンまで留まると占領完了です。各陣営の所持金は500 Gが上限です。
미니맵의 황금색 마름모가 보물 상자입니다. 점령 가능한 유닛이나 특수 유닛이 상자 칸으로 이동하거나, 인접한 상태에서 상자를 누르면 장비를 얻고 행동을 마칩니다. 상자는 다른 곳에 다시 나타납니다.|A golden diamond on the minimap marks the treasure chest. A capture-capable or signature unit can move onto it or click it from an adjacent hex. Opening it spends the action and the chest reappears elsewhere.|小地图的金色菱形表示宝箱。能占领的单位或特殊单位可移到宝箱格，也可在相邻格点击宝箱。开启会消耗行动，宝箱随后在其他位置重现。|ミニマップの金色のひし形が宝箱です。占領可能なユニットや特別ユニットは、宝箱のマスへ移動するか隣接して押すと開けられます。開封は行動を消費し、箱は別の場所に再出現します。
공병은 인접 가교 지점(＋)에 다리를 놓고, 물가의 수로 공사 지점(≈)을 파서 강과 호수를 연결합니다. 구난차는 인접한 아군 차량과 보병 계열(✚)을 회복합니다. 수송 유닛은 ⇄ 표시로 탑승 및 하차할 수 있습니다.|Engineers build bridges at adjacent ＋ sites and dig canals at ≈ shore sites. Recovery vehicles heal adjacent allied vehicles and infantry marked ✚. Use ⇄ to board or unload transports.|工兵可在相邻的 ＋ 架桥点建桥，并在 ≈ 水边施工点开挖运河。抢修车可恢复标有 ✚ 的相邻友方车辆和步兵。用 ⇄ 搭乘或离开运输单位。|工兵は隣接する＋地点に橋を架け、岸辺の≈地点で水路を掘ります。回収車は✚の隣接味方車両と歩兵を回復します。⇄で輸送ユニットに乗降します。
아군 생산 시설에서 유닛을 생산합니다. 시설 칸이 차 있으면 해당 병과가 이동할 수 있는 빈 인접 칸에 배치합니다. 자동 생산을 설정하면 매 아군 턴에 잔액과 빈 인접 칸이 있으면 1기를 생산하고 지정한 부대에 배정합니다. 아군 거점에서는 병력을 회복할 수 있습니다. 해상 유닛은 아군 항구에 인접한 칸에서 회복합니다. 수동 생산, 자동 생산, 회복은 거점당 한 턴에 한 번 사용할 수 있습니다.|Produce units at allied facilities. If the facility is occupied, the unit deploys to a compatible empty adjacent hex. Auto production deploys one unit per turn when funds and space allow, then assigns its squad. Heal at allied sites or, for naval units, beside allied ports. Each site can produce or repair once per turn.|在友方设施生产单位。设施格被占用时，单位部署到相邻且可通行的空格。资金和空位足够时，自动生产每回合生产一个单位并分配到指定小队。单位可在友方据点恢复，海军可在友方港口旁恢复。每个据点每回合只可生产或恢复一次。|味方施設でユニットを生産します。施設が埋まっていれば進入可能な隣接空きマスに配置します。自動生産は資金と空きがあれば毎ターン1機生産し、指定部隊に配属します。味方拠点で回復でき、海上ユニットは味方の港に隣接して回復します。生産・回復は拠点ごとに毎ターン1回です。
시작 5팩에는 진영 특수 유닛이 한 장 이상 나옵니다. 고유 유닛이 있는 진영은 고유 카드도 한 장 이상 나옵니다. 등장 순서는 매 판 달라집니다. 그 외 일반 75% · 고유 20% · 특수 5%. 각 등급에서 중복 20%, 신규 80%입니다. 한쪽 후보가 없으면 같은 등급의 다른 쪽에서 뽑습니다. 중복 카드마다 해당 유닛의 생산 계급이 한 단계 올라갑니다.|The first five packs guarantee at least one faction signature card and, where available, one unique card. The order varies each game. Other draws are 75% standard, 20% unique, and 5% signature. Within each tier, the odds are 20% duplicate and 80% new, falling back to the available pool in that tier. Each duplicate raises that unit's production rank by one.|前五包至少包含一张阵营特殊卡；有专属单位的阵营还至少获得一张专属卡。出现顺序每局不同。其余抽卡概率为普通 75%、专属 20%、特殊 5%。每个稀有度内，重复 20%、新卡 80%；若某一类无候选，则从同稀有度的另一类抽取。每张重复卡使该单位的生产军衔提升一级。|最初の5パックには陣営の特別カードが1枚以上、固有ユニットがある陣営では固有カードも1枚以上入ります。順番は毎回変わります。その他の排出率は一般75%、固有20%、特別5%です。各等級で重複20%、新規80%となり、候補がない場合は同じ等級のもう一方から抽選します。重複1枚につき、そのユニットの生産階級が1つ上がります。
유닛당 장비 한 개를 착용합니다. 새 장비를 얻으면 하나를 골라 장착하고 나머지는 전장에 떨어뜨립니다. 장비를 가진 유닛이 쓰러져도 장비가 떨어집니다. 인접한 장비를 누르면 주울 수 있습니다. 내 턴을 끝내면 주워 가지 않은 장비는 사라집니다. 유닛 세부 정보에서 인접한 아군에게 장비를 건네면 준 유닛의 행동이 끝납니다. 천공의 날개는 지상·해상 유닛을 공중 유닛으로 바꾸고 무장과 사거리는 유지합니다. 기존 공중 유닛도 장착할 수 있으며 비행 능력은 그대로입니다. 날개로 비행 중인 유닛은 원래 이동할 수 있는 지형에서만 날개를 해제하거나 교체할 수 있습니다.|Each unit equips one item. When you find new gear, choose which to keep. The other item drops on the map, as does gear from defeated units. Click adjacent gear to pick it up. Unclaimed gear vanishes at turn end. Transferring gear to an adjacent ally spends the giver's action. Skyborne Wings let ground and naval units fly with their existing weapons and range. Air units may equip them as well. Remove or replace the wings only on terrain the unit could normally occupy.|每个单位只能装备一件物品。获得新装备时选一件保留，另一件会掉落；被击败单位的装备也会掉落。点击相邻装备拾取，回合结束时未拾取的装备会消失。向相邻友军转交装备会消耗交出方的行动。天空之翼能让地面与海上单位飞行，保留原有武器和射程，空中单位也可装备。只能在单位原本可停留的地形卸下或更换翅膀。|装備は1ユニットにつき1つです。新しい装備を入手すると残す方を選び、もう一方は戦場に落ちます。撃破されたユニットの装備も落ちます。隣接する装備を押して拾えます。拾われなかった装備はターン終了時に消えます。隣接する味方への譲渡は渡す側の行動を消費します。天空の翼は武装と射程を維持したまま地上・海上ユニットを飛行させます。空中ユニットも装備でき、元の兵種で進入できる地形でのみ外したり交換したりできます。
신은 체력 100이며 공격을 받습니다. 자기 턴 시작 시 발밑의 적 거점을 중립화하고, 인접 지상·공중 유닛에 기본 피해 1을 줍니다. 턴 종료 시 빈 인접 지상 칸에 보병을 소환합니다. 소환할 칸이 없으면 체력 10을 잃고, 소환 유닛이 7기면 소환을 건너뜁니다. 아군 미카엘이 없으면 1% 확률로 보병 대신 대천사 미카엘을 소환합니다.|The Deity has 100 HP and can be attacked. It neutralizes the enemy site beneath it at turn start, deals 1 base damage to adjacent ground or air units, and summons infantry on an adjacent empty ground hex at turn end. A blocked summon costs 10 HP. It skips summoning at the seven-unit cap. A summon has a 1% chance to be Archangel Michael if he is not already in service.|神有 100 点生命值，可被攻击。回合开始时将脚下敌方据点变为中立，可对相邻地面或空中单位造成 1 点基础伤害，回合结束时在相邻地面空格召唤步兵。召唤受阻时损失 10 点生命值，达到七个召唤单位上限时跳过召唤。若大天使米迦勒尚未在场，有 1% 的概率召唤他。|神は体力100で攻撃を受けます。ターン開始時に足元の敵拠点を中立化し、隣接する地上・空中ユニットに基本ダメージ1を与えます。ターン終了時に隣接する地上の空きマスへ歩兵を召喚します。召喚が阻まれると体力を10失い、召喚上限の7機に達すると召喚を見送ります。大天使ミカエルが出撃中でなければ1%の確率で召喚されます。
39턴까지 보유 본부가 없으면 탈락합니다. 40턴부터는 본부 없이도 점령지가 하나라도 있으면 생존합니다. 상대 진영을 모두 탈락시키면 승리합니다. 40턴부터 3턴마다 침수되며 주황색 사선 구역의 거점과 유닛은 파괴됩니다.|Through turn 39, losing all headquarters eliminates a faction. From turn 40 onward, any owned site keeps it in play. Eliminate all rival factions to win. Flooding begins on turn 40 and advances every three turns, destroying sites and units in the orange striped zone.|第 39 回合之前，失去全部总部的阵营将被淘汰。第 40 回合起，只要保有一个据点即可继续。淘汰所有对手即获胜。洪水从第 40 回合开始，每三回合推进一次，摧毁橙色斜线区域内的据点和单位。|39ターンまでは司令部をすべて失うと敗退します。40ターン以降は拠点が1つでもあれば残れます。すべての敵陣営を敗退させると勝利です。40ターンから3ターンごとに浸水し、オレンジ色の斜線区域の拠点とユニットは破壊されます。
진영 고유의 특수 유닛 카드를 해금하면 본부에서 생산할 수 있습니다.|Unlock your faction's signature card to produce that unit at headquarters.|解锁阵营特殊单位卡后，即可在总部生产该单位。|陣営の特別カードを解放すると司令部で生産できます。
배정된 특수 유닛은 처음 1기가 주어지며 잃으면 본부에서 재생산할 수 있습니다.|You start with one signature unit. If lost, you can produce it again at headquarters.|开局获配一个特殊单位，失去后可在总部重新生产。|開始時に特別ユニットが1機付与され、失った場合は司令部で再生産できます。
뒤집힌 다섯 장 중 한 장을 뽑으세요. 장비가 나오면 장착할 아군을 선택할 수 있습니다.|Pick one of the five face-down cards. If you draw gear, choose an ally to equip it.|从五张背面朝上的卡牌中抽一张。抽到装备时可选择一名友军装备。|裏向きの5枚から1枚選びます。装備を引いた場合は装備する味方を選べます。
다섯 장 중 한 장을 뒤집으세요. 선택한 유닛이 무료로 배치됩니다.|Flip one of the five cards to deploy that unit for free.|翻开五张卡牌中的一张，免费部署该单位。|5枚から1枚をめくると、そのユニットを無料で配置できます。
지금 받을 수 있습니다.|Ready to claim.|现在可以领取。|受け取り可能です。
부스트팩에서 이번 작전의 생산 유닛을 해금하세요.|Open booster packs to unlock units for this campaign.|开启补充包，解锁本次战役可生产的单位。|パックを開封して、この作戦で生産できるユニットを解放しましょう。
유닛 한도에 도달했습니다. 아군 유닛 수를 줄여 주세요.|Unit cap reached. Free up an allied unit slot.|单位数量已达上限，请腾出一个友军名额。|ユニット上限です。味方の枠を空けてください。
같은 특수 유닛이 이미 전장에 있습니다.|This signature unit is already in service.|该特殊单位已在场。|同じ特別ユニットが出撃中です。
함정을 배치할 아군 항구를 확보하세요.|Secure an allied port to deploy the ship.|请确保拥有可部署舰船的友方港口。|艦船を配置できる味方の港を確保してください。
증원 유닛을 배치할 아군 생산 거점을 확보하세요.|Secure an allied production site to deploy the reinforcement.|请确保拥有可部署增援单位的友方生产据点。|増援を配置できる味方の生産拠点を確保してください。
이미 다른 곳에서 획득한 장비입니다.|This gear has already been claimed elsewhere.|该装备已在其他地方被获取。|この装備はすでに別の場所で獲得されています。
이 장비를 장착하거나 교체할 수 있는 아군 유닛이 없습니다.|No ally can equip this gear or swap it in.|没有友军可以装备或换上该物品。|この装備を装着または交換できる味方がいません。
장비를 교체할 아군을 선택하세요. 기존 장비는 전장에 떨어집니다.|Choose an ally to swap gear. Their old gear drops on the map.|选择要更换装备的友军。原有装备会掉落在战场上。|装備を交換する味方を選んでください。元の装備は戦場に落ちます。
장비를 받을 아군 유닛을 선택하세요.|Choose an ally to receive the gear.|选择一名接收装备的友军。|装備を受け取る味方を選んでください。
다음 턴부터 행동|Can act next turn|下回合起可行动|次ターンから行動可能
전장 특수 유닛 승급|Signature unit promoted|战场特殊单位已晋升|出撃中の特別ユニットが昇進
전장 특수 유닛|Signature unit in service|战场特殊单位|出撃中の特別ユニット
보너스 배치 완료|Bonus deployed|奖励已部署|ボーナス配置完了
이번 턴 무료 보상을 포기했습니다.|Free turn reward skipped.|已放弃本回合免费奖励。|今ターンの無料報酬を放棄しました。
보너스 증원을 포기했습니다.|Bonus reinforcement skipped.|已放弃奖励增援。|ボーナス増援を放棄しました。
보너스 배치 대기|Bonus deployment pending|奖励等待部署|ボーナスの配置待ち
본부·보급창|HQ or supply depot|总部或补给站|司令部または補給所
`;

const localizedPatterns=[
  [/^(T\d+ \/ )(.+) 차례$/,'{1}{2} turn','{1}{2}回合','{1}{2}のターン'],
  [/^(T\d+ \/ )작전 종료$/,'{1}Campaign ended','{1}战役结束','{1}作戦終了'],
  [/^([1-5])성 장군$/,'{1}-star General','{1}星将军','{1}つ星将軍'],
  [/^(\d+)팩$/,'{1} packs','{1} 包','{1}パック'],
  [/^(\d+(?:\/\d+)?)기$/,'{1} units','{1} 个单位','{1}機'],
  [/^보너스 카드 ([1-5])번$/,'Bonus card {1}','奖励卡牌 {1}','ボーナスカード {1}'],
  [/^컴퓨터 (\d+)$/,'CPU {1}','电脑 {1}','CPU {1}'],
  [/^(\d+)번 부대$/,'Squad {1}','小队 {1}','第{1}部隊'],
  [/^병력 (\d+\/\d+)$/,'Strength {1}','兵力 {1}','兵力 {1}'],
  [/^주는 피해 (\d+)$/,'Damage dealt {1}','造成伤害 {1}','与ダメージ {1}'],
  [/^받는 피해 (\d+)$/,'Damage taken {1}','受到伤害 {1}','被ダメージ {1}'],
  [/^선제 반격 (\d+)$/,'First counter {1}','先制反击 {1}','先制反撃 {1}'],
  [/^피해 반사 (\d+)$/,'Reflected damage {1}','反弹伤害 {1}','反射ダメージ {1}'],
  [/^상성 (\+\d+)$/,'Matchup {1}','克制加成 {1}','相性 {1}'],
  [/^(.+) 카드$/,'{1} card','{1}卡牌','{1}カード'],
  [/^(.+)에서 생산 가능$/,'Available at {1}','可在{1}生产','{1}で生産可能'],
  [/^다음 보급 (\d+)턴$/,'Next supply: turn {1}','下次补给：第 {1} 回合','次の補給：ターン {1}'],
  [/^다음 수입 (\+\d+ G)$/,'Next income {1}','下次收入 {1}','次の収入 {1}'],
  [/^지금 생산 가능 (\d+\/\d+)곳$/,'Production ready at {1} sites','{1} 个据点可生产','{1}拠点で生産可能'],
  [/^(.+) 턴$/,'{1} turn','{1}回合','{1}のターン'],
  [/^다음 침수까지 (\d+)턴$/,'Next flood in {1} turns','距下次洪水还有 {1} 回合','次の浸水まで {1} ターン'],
  [/^침수 (\d+)$/,'Flood {1}','洪水 {1}','浸水 {1}'],
  [/^공격 (\d+)$/,'Attack {1}','攻击 {1}','攻撃 {1}'],
  [/^회복 (\d+ G)$/,'Repair {1}','恢复 {1}','回復 {1}'],
  [/^확보 후 턴당 (\+\d+ G)$/,'{1} per turn after capture','占领后每回合 {1}','占領後は毎ターン {1}'],
  [/^점령 → (.+)$/,'Capture → {1}','占领 → {1}','占領 → {1}'],
  [/^시드 (.+)$/,'Seed {1}','种子 {1}','シード {1}']
];

const battleReportTranslations=`
39턴까지 본부 사수|Defend HQ through turn 39|第 39 回合前保卫总部|39ターンまで司令部を死守
40턴부터 거점 사수|Defend sites from turn 40|第 40 回合起保卫据点|40ターンから拠点を死守
적 본부 점령 또는 적군 전멸|Capture enemy HQ or eliminate the enemy|占领敌方总部或歼灭敌军|敵司令部を占領するか敵軍を撃破
거점 확보|Secure sites|夺取据点|拠点を確保
적 본부 점령 또는 전멸|Capture enemy HQ or eliminate opposing forces|占领敌方总部或歼灭敌军|敵司令部を占領するか敵軍を撃破
보유 중|Owned|已占领|保有中
미점령|Unclaimed|未占领|未占領
중립 거점|Neutral site|中立据点|中立拠点
일반 지형|Open terrain|普通地形|一般地形
유닛 선택 해제|Unit deselected|已取消单位选择|ユニット選択解除
지형 선택 해제|Terrain deselected|已取消地形选择|地形選択解除
현재 명령까지 저장했습니다.|Campaign saved.|已保存当前战役。|現在の作戦をセーブしました。
브라우저 저장 공간을 사용할 수 없습니다.|Browser storage is unavailable.|无法使用浏览器存储。|ブラウザーの保存領域を利用できません。
저장된 작전을 이어갑니다.|Continuing the saved campaign.|继续已保存的战役。|保存した作戦を再開します。
보유 본부가 없습니다.|No headquarters remain.|没有剩余总部。|司令部を失いました。
상대 유닛을 모두 격파했습니다.|All opposing units defeated.|已击败全部敌方单位。|すべての敵ユニットを撃破しました。
전력이 소진됐습니다.|No forces remain.|部队已耗尽。|戦力が尽きました。
모든 진영이 마지막 거점을 잃었습니다.|All factions lost their last site.|所有阵营都失去了最后的据点。|全陣営が最後の拠点を失いました。
무승부. 남은 전력으로 공격하거나 적 본부를 점령할 수 없습니다.|Draw. The remaining forces cannot attack or capture enemy HQ.|平局。剩余部队无法攻击或占领敌方总部。|引き分けです。残存戦力では攻撃や敵司令部の占領ができません。
아군 명령을 선택하세요.|Choose an allied command.|请选择友军指令。|味方コマンドを選んでください。
표시된 이동 칸 또는 공격 대상을 선택하세요.|Choose a highlighted destination or attack target.|请选择标记的移动格或攻击目标。|表示された移動先か攻撃対象を選んでください。
점령을 지시할 수 있습니다. 방어대를 남겨 다음 턴까지 버티세요.|You can order a capture. Keep the unit here until next turn.|可以下令占领。请让该单位坚守至下个回合。|占領を指示できます。次のターンまで部隊を留めてください。
점령할 거점을 고르세요. 지시한 부대가 버티면 다음 턴에 확보합니다.|Choose a site to capture. Hold it with the ordered unit until next turn.|选择要占领的据点，让执行命令的单位坚守至下一回合。|占領する拠点を選び、指示した部隊で次のターンまで守ってください。
인접한 ⇄ 칸에서 하차합니다.|Disembark on an adjacent ⇄ hex.|在相邻的 ⇄ 格下车。|隣接する⇄のマスに降ります。
지도에서 빈 칸을 선택해 순간이동|Select an empty hex to teleport|选择空格进行传送|空きマスを選んでテレポート
항공기가 출격했습니다.|Aircraft launched.|飞机已出击。|航空機が発進しました。
보병이 상륙했습니다.|Infantry landed.|步兵已登陆。|歩兵が上陸しました。
보병이 하차했습니다.|Infantry disembarked.|步兵已下车。|歩兵が降車しました。
가교를 설치했습니다.|Bridge built.|浮桥已架设。|橋を架けました。
수로를 팠습니다. 물길이 연결되면 함정이 지나갈 수 있습니다.|Canal dug. Ships can pass once waterways are connected.|已开挖运河。连通水路后，舰船即可通行。|水路を掘りました。水路がつながると艦船が通航できます。
이동·행동 불가|Cannot move or act|无法移动或行动|移動・行動不可
인접 아군으로 선택해 획득|Select with an adjacent ally to collect|用相邻友军选择并拾取|隣接する味方で選択して取得
점령 가능한 유닛이나 특수 유닛으로 인접한 상자를 선택하세요.|Select the adjacent chest with a capture-capable or signature unit.|用能占领的单位或特殊单位选择相邻宝箱。|占領可能なユニットか特別ユニットで隣接する宝箱を選んでください。
램프 점령|Claim lamp|占领神灯|ランプを獲得
램프의 지니 획득|Genie of the Lamp acquired|已获得神灯精灵|ランプのジーニーを獲得
중립 램프가 다른 곳에 출현|The neutral lamp reappeared elsewhere|中立神灯在其他地点重现|中立ランプが別の場所に出現
램프 상태로 전환|Returned to lamp form|已变回神灯|ランプ状態へ移行
지니의 램프|Genie's lamp|精灵的神灯|ジーニーのランプ
손오공 분신 소환|Wukong clone summoned|已召唤孙悟空分身|孫悟空の分身を召喚
다음 턴부터 행동할 수 있습니다.|Can act from next turn.|下回合起可行动。|次のターンから行動できます。
반격 없음|No counterattack|没有反击|反撃なし
선생님 선제 반격|Teacher's preemptive counter|老师先制反击|先生が先制反撃
공격 취소|Attack canceled|攻击取消|攻撃中止
피해 반사|Damage reflected|伤害反弹|ダメージ反射
공격력 +1 / 최대 체력 +1 (영구)|Attack +1 / Max HP +1 (permanent)|攻击力 +1／最大生命值 +1（永久）|攻撃力+1／最大体力+1（永続）
성장 조건 미달|Growth threshold not reached|未达到成长条件|成長条件未達
이 부대가 버티면 다음 턴에 완료|Completes next turn if this unit holds|该单位坚守至下一回合即可完成|部隊が留まれば次ターンに完了
선택한 생산 거점의 명령을 확인하세요.|Review the selected site's production orders.|查看所选生产据点的指令。|選択した生産拠点の命令を確認してください。
아군 생산 거점을 선택하세요.|Select an allied production site.|请选择友方生产据点。|味方の生産拠点を選んでください。
다음 침수 구역입니다.|This hex will flood next.|该格将在下一波洪水中淹没。|次に浸水するマスです。
이 거점에서 생산할 수 있는 유닛이 없습니다.|This site has no units available to produce.|该据点没有可生产的单位。|この拠点で生産できるユニットがありません。
부스트팩에서 해금해야 합니다.|Unlock this unit in a booster pack first.|需要先从补充包中解锁。|先にパックで解放してください。
배정된 특수 유닛이 이미 생존 중입니다.|The signature unit is already in service.|该特殊单位仍在战场上。|特別ユニットは出撃中です。
유닛을 배치할 수 있는 빈 칸이 없습니다.|No valid deployment hex is free.|没有可部署单位的空格。|配置可能な空きマスがありません。
이번 턴에 이미 사용한 거점입니다.|This site has already been used this turn.|该据点本回合已使用。|この拠点は今ターン使用済みです。
잔액이 부족합니다.|Insufficient gold.|金币不足。|資金が足りません。
아군 유닛의 행동 차례가 아닙니다.|This allied unit cannot act now.|现在不是该友军的行动时机。|この味方は今行動できません。
아군 항구에 인접한 해상 유닛을 선택하세요.|Select a naval unit next to an allied port.|请选择与友方港口相邻的海上单位。|味方の港に隣接する海上ユニットを選んでください。
아군 거점에 있는 유닛을 선택하세요.|Select a unit at an allied site.|请选择位于友方据点的单位。|味方拠点にいるユニットを選んでください。
이미 최대 체력입니다.|Already at full health.|生命值已满。|すでに体力が最大です。
이번 턴의 행동이나 거점 사용을 이미 마쳤습니다.|The action or site has already been used this turn.|本回合的行动或据点已使用。|今ターンの行動または拠点は使用済みです。
부대 배정 해제|Squad assignment cleared|已取消小队分配|部隊割り当て解除
장착 장비 없음|No equipment equipped|未装备物品|装備なし
침수 발생|Flooding struck|洪水来袭|浸水発生
확보|Capture complete|已占领|占領完了
착함 완료|landed on carrier|已降落航母|着艦完了
탑승 완료|boarded|已搭乘|搭乗完了
하차 완료|disembarked|已下车|降車完了
궤도 개척 전개|Orbital Expansion deployed|已部署轨道开拓|軌道開拓を展開
범위 내 적 마비|Enemies in range disabled|范围内敌军瘫痪|範囲内の敵を無力化
위성 발사 취소|Satellite launch canceled|卫星发射已取消|衛星発射を中止
4칸 안에서 위성을 배치할 칸을 선택하세요.|Choose a hex within four spaces for the satellite.|请选择四格范围内的卫星部署格。|衛星を配置する4マス以内のマスを選んでください。
4칸 안의 위성 배치 칸을 선택하세요.|Choose a satellite deployment hex within four spaces.|请选择四格范围内的卫星部署格。|4マス以内の衛星配置マスを選んでください。
다음 턴부터 행동합니다.|Can act starting next turn.|下回合起可行动。|次のターンから行動できます。
이번 턴 무료 보상 도착|Free turn reward arrived|本回合免费奖励已送达|今ターンの無料報酬が到着
벡터 연합|Vector Alliance|矢量联盟|ベクター同盟
베일 연방|Veil Federation|帷幕联邦|ヴェイル連邦
노바 연합|Nova Alliance|新星联盟|ノヴァ同盟
오닉스 연합|Onyx Alliance|缟玛瑙联盟|オニキス同盟
광휘 장갑병 CEO|Radiant CEO|辉光装甲 CEO|光輝装甲CEO
신 소환 실패|Deity summon blocked|神的召唤受阻|神の召喚が阻まれました
신 소멸|Deity lost|神已消失|神が消滅
체력 10 감소|Lost 10 HP|损失 10 点生命值|体力10減少
이번 턴의 공격 기회를 사용했습니다.|Attack already spent this turn.|本回合已使用攻击机会。|今ターンの攻撃は使用済みです。
세 다리와 두 가교 지점으로 전선을 넓히세요. 거점 수입으로 증원하고, 적 본부를 점령하거나 적군을 전멸시키세요.|Expand along the three bridges and two bridge sites. Use site income to reinforce, then capture enemy HQ or eliminate the enemy.|利用三座桥和两个架桥点拓展战线。用据点收入增援，再占领敌方总部或歼灭敌军。|3本の橋と2つの架橋地点から戦線を広げます。拠点収入で増援し、敵司令部を占領するか敵軍を全滅させてください。
거점을 점령해 전력을 늘리고 적 본부를 점령하거나 적군을 전멸시키세요.|Capture sites to build your forces, then capture enemy HQ or eliminate the enemy.|占领据点扩大兵力，然后占领敌方总部或歼灭敌军。|拠点を占領して戦力を増やし、敵司令部を占領するか敵軍を全滅させてください。
베일 협약|Veil Pact|帷幕协约|ヴェイル協約
노바 연맹|Nova League|新星联盟|ノヴァ連盟
오닉스 평의회|Onyx Council|缟玛瑙议会|オニキス評議会
점령지|Site|据点|拠点
공격·반격 불가|Cannot attack or counter|无法攻击或反击|攻撃・反撃不可
램프 상태에서는 공격할 수 없습니다.|Cannot attack in lamp form.|神灯形态无法攻击。|ランプ状態では攻撃できません。
공격할 수 없는 대상입니다.|This target cannot be attacked.|无法攻击该目标。|攻撃できない対象です。
재장전 중입니다.|Reloading.|正在装填。|リロード中です。
사거리 밖입니다.|Out of range.|超出射程。|射程外です。
전력 감소|Forces diminished|兵力减少|戦力減少
마지막 본부를 잃었습니다.|You lost your last headquarters.|你失去了最后一个总部。|最後の司令部を失いました。
마지막 점령지를 잃었습니다.|You lost your last site.|你失去了最后一个据点。|最後の拠点を失いました。
모든 상대 진영이 본부를 잃었습니다.|All rivals lost their headquarters.|所有对手都失去了总部。|すべての敵陣営が司令部を失いました。
모든 상대 진영이 점령지를 잃었습니다.|All rivals lost their sites.|所有对手都失去了据点。|すべての敵陣営が拠点を失いました。
장비 획득|Gear acquired|已获得装备|装備獲得
자동 장착|Equipped automatically|已自动装备|自動装備
장착 완료|Equipped|装备完成|装備完了
장비를 전장에 떨어뜨렸습니다.|Gear dropped on the battlefield.|装备已掉落在战场上。|装備が戦場に落ちました。
장착할 장비를 선택하세요. 나머지는 전장에 떨어집니다.|Choose which gear to equip. The other item drops on the map.|选择要装备的物品，其余物品会掉落在战场上。|装備する方を選んでください。もう一方は戦場に落ちます。
지상·해상 유닛을 공중 유닛으로 전환|Lets ground and naval units fly|使地面和海上单位能够飞行|地上・海上ユニットを飛行可能にする
항해할 수 있는 물 위에서만 날개를 해제할 수 있습니다.|Remove the wings only over navigable water.|只能在可航行水域卸下翅膀。|航行可能な水域でのみ翼を外せます。
지상으로 돌아온 뒤 날개를 해제하세요.|Return to land before removing the wings.|请返回陆地后再卸下翅膀。|地上に戻ってから翼を外してください。
적 신의 영향으로 램프가 다른 곳에 중립 상태로 출현|The enemy Deity sent the lamp elsewhere as a neutral relic|敌方神使神灯以中立状态在其他地点重现|敵の神の影響で、中立ランプが別の場所に出現
탑승 유닛을 먼저 내리세요.|Unload the passenger first.|请先卸载搭乘单位。|先に搭乗ユニットを降ろしてください。
중립 램프는 인접한 점령 유닛이 한 번에 획득합니다. 지니가 쓰러지면 다른 곳에 중립 램프로 나타납니다. 이동과 공격을 모두 마치면 램프가 되어 다음 자기 턴을 쉽니다. 램프 상태로 적 신 옆에서 자기 턴을 마치면 다른 곳에 중립 램프로 나타납니다. 인접한 적 점령 유닛이 같은 진영으로 세 번 시도하면 램프를 차지합니다. 선공 시 반격을 받지 않습니다.|An adjacent capture unit claims a neutral lamp in one attempt. A defeated Genie returns elsewhere as a neutral lamp. After moving and attacking, it becomes a lamp and skips its next turn. Ending its turn next to an enemy Deity makes it neutral again. The same enemy faction needs three adjacent capture attempts to take an owned lamp. Its opening attacks cannot be countered.|相邻的占领单位可一次取得中立神灯。精灵被击败后会在别处变成中立神灯。移动并攻击后变回神灯，下个己方回合休眠。在敌方神旁结束回合会再次变为中立。已归属的神灯须由同一敌方阵营相邻占领三次才能夺取。精灵先攻时不会遭到反击。|隣接する占領ユニットは中立ランプを1回で取得できます。ジーニーは撃破されると別の場所に中立ランプとして再出現します。移動と攻撃の後にランプとなり、次の自ターンを休みます。敵の神の隣でターンを終えると再び中立化します。同じ敵陣営が隣接して3回占領すると所有権を奪えます。先攻は反撃されません。
인접 지상·공중 대상을 기본 피해 1로 공격합니다. 자기 턴 시작 시 발밑의 적 거점을 중립화합니다. 턴 종료 시 보병을 소환합니다. 진영당 소환 유닛이 7기에 도달하면 소환을 건너뜁니다. 소환을 시도할 때 배치할 지상 칸이 없으면 체력 10을 잃습니다. 1% 확률로 보병 대신 대천사 미카엘을 소환합니다. 아군 미카엘이 이미 있으면 보병을 소환합니다.|Deals 1 base damage to adjacent ground or air targets. Neutralizes the enemy site underfoot at turn start and summons infantry at turn end. Skips summoning at the seven-unit cap and loses 10 HP if a required summon has no legal hex. A summon has a 1% chance to be Michael if he is not already in service.|对相邻地面或空中目标造成 1 点基础伤害。回合开始时中立化脚下敌方据点，回合结束时召唤步兵。达到七个召唤单位上限时跳过召唤；需召唤却没有合法空格时损失 10 点生命值。米迦勒未在场时有 1% 的概率召唤他。|隣接する地上・空中の敵に基本ダメージ1を与えます。ターン開始時に足元の敵拠点を中立化し、終了時に歩兵を召喚します。上限7機で召喚を見送り、必要な召喚の配置先がなければ体力を10失います。ミカエルが未出撃なら1%の確率で召喚します。
공격 기회를 써서 4칸 안에 위성을 배치합니다. 2턴 동안 반경 2칸의 적 유닛이 이동·행동·반격을 할 수 없고, 적 거점은 수입·생산·시설 회복이 중단됩니다. 은폐 지상·공중 적을 탐지하고, 아군 지상 유닛의 숲·고지 이동 비용을 1로 줄입니다. 재사용 대기 4턴. 같은 칸과 인접 아군 생산기지의 비용이 50% 줄어듭니다(올림).|Spends an attack to place a satellite within four hexes. For two turns, enemies within two hexes cannot move, act or counter; enemy sites lose income, production and repair. Detects concealed ground and air units and reduces allied forest and hill movement costs to one. Four-turn cooldown. Allied production on or next to Zherkan costs half, rounded up.|消耗攻击机会在四格内布置卫星。两回合内，半径两格的敌军不能移动、行动或反击，敌方据点停止收入、生产和恢复。侦测隐蔽地面与空中单位，并使友军地面单位通过森林、高地的消耗降为 1。冷却四回合。同格和相邻友方基地的生产费用减半，向上取整。|攻撃を消費し4マス以内に衛星を配置します。2ターンの間、半径2マスの敵は移動・行動・反撃できず、敵拠点の収入・生産・回復を停止します。地上・空中の隠密を探知し、味方地上ユニットの森・高地の移動コストを1にします。再使用は4ターン後。足元と隣接する味方施設の生産費は半額（切り上げ）です。
루돌프를 타고 비행하며 인접 육해공 대상을 기본 피해 1로 공격합니다. 인접 아군의 기본 공격력 +20%. 턴 종료 시 인접 아군을 최대 체력·병력의 10%만큼 회복합니다. 인접한 적이 없으면 장비가 없는 인접 아군 한 기에게 무작위 장비를 바로 장착해 줍니다.|Flies with Rudolph and deals 1 base damage to adjacent land, air or sea targets. Adjacent allies gain 20% base attack and recover 10% of maximum health at turn end. With no adjacent enemy, gives a random item to one adjacent ally without gear.|骑乘鲁道夫飞行，对相邻海陆空目标造成 1 点基础伤害。相邻友军基础攻击力提高 20%，回合结束时恢复最大生命值或兵力的 10%。周围无敌军时，为一个相邻且无装备的友军赠送随机装备。|ルドルフと飛行し、隣接する陸海空の敵に基本ダメージ1。隣接する味方の基本攻撃力を20%上げ、ターン終了時に最大体力・兵力の10%を回復します。隣に敵がいなければ、装備なしの隣接味方1機にランダム装備を贈ります。
인접 지상 유닛을 공격합니다. 한 번의 공격으로 받는 피해는 1이며, 선공이나 반격으로 적을 격파하면 체력을 전부 회복합니다.|Attacks adjacent ground units. Takes only 1 damage per attack and fully heals after defeating an enemy by attack or counter.|攻击相邻地面单位。每次受击只损失 1 点生命值，主动攻击或反击击败敌人后完全恢复。|隣接する地上ユニットを攻撃します。被ダメージは1回につき1で、先攻や反撃で敵を撃破すると全回復します。
근두운으로 비행하며 여의봉으로 1~2칸의 지상·공중·수상 유닛을 공격합니다. 공격 기회를 써서 인접한 빈 지상 칸에 분신을 소환합니다. 진영당 분신은 최대 2기입니다.|Flies on a cloud and attacks ground, air or surface targets 1–2 hexes away with his staff. Spends an attack to summon a clone on an adjacent empty ground hex. Up to two clones per faction.|乘云飞行，用金箍棒攻击 1～2 格内的地面、空中和水面目标。消耗攻击机会在相邻地面空格召唤分身。每个阵营最多两个分身。|筋斗雲で飛び、如意棒で1～2マスの地上・空中・水上の敵を攻撃します。攻撃を消費して隣接する地上の空きマスに分身を召喚します。陣営ごとに最大2機です。
보병과 같은 능력으로 이동·공격·점령할 수 있습니다. 소환 다음 턴부터 행동합니다.|Moves, attacks and captures like infantry. Can act from the turn after summoning.|可像步兵一样移动、攻击和占领。召唤后的下回合起可行动。|歩兵と同じように移動・攻撃・占領できます。召喚の次のターンから行動できます。
턴마다 비어 있고 침수되지 않은 지도 칸 어디든 순간이동합니다. 인접 아군 유닛 1기를 태우고, 탑승 유닛이 설 수 있는 인접 빈칸에 내립니다. 하차한 유닛은 다음 턴부터 행동합니다.|Teleports to any empty unflooded hex each turn. Carries one adjacent ally and unloads it onto an adjacent free hex it can occupy. The passenger can act on the following turn.|每回合可传送到任一未被淹没的空格。可搭载一名相邻友军，并在该单位可停留的相邻空格卸载。乘员下回合起可行动。|毎ターン、浸水していない任意の空きマスにテレポートできます。隣接する味方1機を運び、その味方が進入可能な隣接空きマスに降ろします。降りたユニットは次ターンから行動可能です。
인접 아군을 한 계급 승급시킵니다. 선생님의 공격·지원 기회를 사용합니다. 최고 계급과 램프 상태는 승급할 수 없습니다. 방어 시 선제 반격(기본 위력 3)하고, 공격을 버티면 실제로 받은 피해를 반사합니다.|Promotes an adjacent ally one rank using its attack or support action. Lamps and max-rank units are ineligible. Counters first with base power 3 and reflects actual damage if it survives.|消耗攻击或支援行动，使相邻友军晋升一级。神灯形态和最高军衔不可晋升。防御时以基础威力 3 先制反击，存活则反弹实际伤害。|攻撃・支援を消費して隣接する味方を1階級昇進させます。最高階級とランプ状態は対象外です。防御時に基本威力3で先制反撃し、生存すると実際に受けたダメージを反射します。
인접한 적의 현재 체력·병력 20%를 흡혈하고 자신의 최대 체력 20%를 회복합니다. 흡혈량이 대상의 최대 체력·병력의 10% 이상이면 공격력과 최대 체력이 영구적으로 1씩 증가합니다. 흡혈은 공격 기회를 소비하며 적의 남은 체력·병력이 5 미만이면 일반 공격을 합니다.|Drains 20% of an adjacent enemy’s current HP or strength and restores 20% of its own max HP. Draining at least 10% of the target’s maximum permanently adds 1 attack and 1 max HP. Uses an attack action; normal attacks apply to targets below 5 HP or strength.|吸取相邻敌人当前生命值或兵力的 20%，并恢复自身最大生命值的 20%。吸取量达到目标最大值的 10% 时，永久增加 1 点攻击力和最大生命值。消耗攻击机会；目标剩余生命值或兵力不足 5 时使用普通攻击。|隣接する敵の現在体力・兵力の20%を吸収し、自分の最大体力の20%を回復します。吸収量が対象の最大値の10%以上なら攻撃力と最大体力が1ずつ永続上昇します。攻撃を消費し、対象の残りが5未満なら通常攻撃です。
인접한 적의 현재 체력·병력과 계급이 모두 사절보다 낮으면 회유할 수 있습니다. 특수 유닛은 회유할 수 없습니다. 회유는 공격 기회를 사용하며, 합류한 유닛은 이번 턴에 행동할 수 없습니다.|Recruits an adjacent enemy with both lower current health or strength and lower rank. Signature units are immune. Uses an attack action, and recruits cannot act that turn.|可劝降当前生命值或兵力及军衔都较低的相邻敌人，特殊单位除外。消耗攻击机会，加入的单位本回合不能行动。|現在体力・兵力と階級が両方低い隣接敵を説得できます。特別ユニットは対象外です。攻撃を消費し、加入したユニットは今ターン行動できません。
가교(＋)를 놓거나 물가에서 수로(≈)를 팝니다. 둘 다 행동을 사용합니다.|Builds bridges (＋) or digs canals (≈) at the shore. Either spends an action.|可架桥（＋）或在岸边挖运河（≈），均消耗行动。|橋（＋）を架けるか岸辺に水路（≈）を掘ります。どちらも行動を消費します。
인접한 아군 차량과 보병 계열(✚)의 체력을 최대 4 회복합니다.|Restores up to 4 HP to adjacent allied vehicles or infantry (✚).|为相邻友方车辆或步兵（✚）最多恢复 4 点生命值。|隣接する味方車両・歩兵（✚）の体力を最大4回復します。
보병 한 부대를 태워 빈 지상 칸에 내립니다.|Carries one infantry unit and unloads it on an empty ground hex.|搭载一个步兵单位，并在地面空格卸载。|歩兵1部隊を運び、地上の空きマスに降ろします。
표적에 인접한 같은 진영의 지상 유닛에게 각각 3 피해를 줍니다. 발사 후 다음 턴은 재장전합니다.|Deals 3 splash damage to ground units of the target’s faction next to it. Reloads the turn after firing.|对目标相邻的同阵营地面单位各造成 3 点溅射伤害。开火后下回合装填。|対象に隣接する同陣営の地上ユニットに各3ダメージ。射撃した次ターンは装填します。
공중 유닛에 강하며 비행 특수 유닛에 추가 피해를 줍니다.|Effective against air units, with bonus damage to flying signature units.|擅长对空，对飞行特殊单位造成额外伤害。|空中ユニットに強く、飛行する特別ユニットに追加ダメージを与えます。
차량에 추가 피해를 줍니다. 비행기에는 약한 피해를 줍니다.|Deals bonus damage to vehicles and low damage to fixed-wing aircraft.|对载具造成额外伤害，对固定翼飞机伤害较低。|車両に追加ダメージを与え、固定翼機には低いダメージを与えます。
인접 적과 정찰 드론이 탐지할 수 있습니다. 공격하면 다음 턴까지 드러납니다.|Detectable by adjacent enemies and recon drones. Attacking reveals it until next turn.|相邻敌军和侦察无人机可以发现它，攻击后暴露至下回合。|隣接する敵と偵察ドローンに探知されます。攻撃すると次ターンまで姿が見えます。
인접 적 지상에도 피해를 줍니다. 공격하면 노출되고 다음 턴은 재장전합니다.|Deals splash damage to adjacent enemy ground units. Attacking reveals it and requires a reload next turn.|对相邻敌方地面单位造成溅射伤害。攻击会暴露位置，下回合需要装填。|隣接する敵地上ユニットにもダメージ。攻撃で姿が見え、次のターンは装填します。
네 칸 안의 잠수함을 탐지합니다. 함정과 잠수함을 공격합니다.|Detects submarines within four hexes. Attacks ships and submarines.|侦测四格内的潜艇，可攻击舰船和潜艇。|4マス以内の潜水艦を探知し、艦船と潜水艦を攻撃します。
이동력 8. 헬기보다 비행기에 더 큰 피해를 줍니다.|Movement 8. Does more damage to airplanes than to helicopters.|移动力 8。对飞机的伤害高于直升机。|移動力8。ヘリより飛行機へのダメージが高いです。
네 칸 안의 은폐 항공기와 두 칸 안의 잠수함을 탐지합니다.|Detects concealed aircraft within four hexes and submarines within two.|侦测四格内的隐形飞机及两格内的潜艇。|4マス以内の隠密航空機と2マス以内の潜水艦を探知します。
일반 지상 유닛 한 부대를 태워 인접한 빈 지상 칸에 내립니다.|Carries one standard ground unit and unloads it on an empty adjacent ground hex.|搭载一个普通地面单位，在相邻地面空格卸载。|一般地上ユニット1部隊を運び、隣接する地上の空きマスに降ろします。
인접 아군 항공기(✚)를 회복시킵니다.|Repairs adjacent allied aircraft (✚).|恢复相邻友方飞机（✚）。|隣接する味方航空機を回復します（✚）。
차량과 수상함에 강하며 공중 표적에는 약한 피해를 줍니다.|Effective against vehicles and surface ships. Deals low damage to airborne targets.|擅长攻击车辆及水面舰艇，也可对空中目标造成较低伤害。|車両と水上艦に強く、空中の敵にも低いダメージを与えます。
보병 한 부대를 태워 바다 건너 지상에 내립니다.|Carries one infantry unit across water and unloads it on land.|载运一个步兵单位跨越水域并在地面卸载。|歩兵1部隊を水域の向こうへ運び、地上に降ろします。
공중과 해상 표적에 강하며 세 칸 안의 잠수함을 탐지합니다.|Effective against air and sea targets. Detects submarines within three hexes.|擅长攻击空中和海上目标，侦测三格内的潜艇。|空中と海上の敵に強く、3マス以内の潜水艦を探知します。
탐지 범위 밖에서는 잠항합니다. 함선만 공격합니다.|Stays submerged outside detection range. Attacks ships only.|在侦测范围外潜航，仅攻击舰船。|探知範囲の外では潜航し、艦船のみ攻撃します。
전투기·공격기·헬기 중 한 부대를 태우고 인접한 빈 칸에 출격시킵니다.|Carries one fighter, attack aircraft or helicopter and launches it into a free adjacent hex.|搭载一架战斗机、攻击机或直升机，并在相邻空格放飞。|戦闘機・攻撃機・ヘリのいずれか1部隊を搭載し、隣接する空きマスに発進させます。
선공|First strike|先攻|先攻
선제 반격|Preemptive counter|先制反击|先制反撃
결과|Result|结果|結果
교전 시작|Battle begins|交战开始|交戦開始
건너뛰기|Skip|跳过|スキップ
카드|Card|卡牌|カード
피해|Damage|伤害|ダメージ
강화|Upgraded|强化|強化
교체|Replace|更换|交換
장착|Equip|装备|装備
드랍|Drop|丢弃|ドロップ
선택|Select|选择|選択
행|Row|行|行
열|Column|列|列
탑승|Board|搭乘|搭乗
위성|Satellite|卫星|衛星
턴|Turn|回合|ターン
시드|Seed|种子|シード
파전|Factions|阵营|陣営
화면 복귀|Restore|恢复|復帰
이 브라우저에서는 전체 화면을 사용할 수 없습니다.|Fullscreen is unavailable in this browser.|此浏览器不支持全屏。|このブラウザーでは全画面表示を利用できません。
화면 모드를 전환할 수 없습니다.|Could not change display mode.|无法切换显示模式。|表示モードを切り替えられません。
선택하면 이 칸 중심으로 반경 2칸에 위성을 전개합니다.|Select this hex for a two-hex satellite radius.|选择此格，在周围两格部署卫星。|このマスを中心に半径2マスへ衛星を展開します。
제르칸으로부터 4칸 안을 선택하세요.|Select within four hexes of Zherkan.|请选择泽尔坎四格内的位置。|ゼルカンから4マス以内を選んでください。
탑승 유닛 하차|Unload passenger|卸载乘员|搭乗ユニットを降ろす
이 칸으로 순간이동|Teleport here|传送至此|ここにテレポート
점령 가능한 유닛이나 특수 유닛이 인접해야 합니다.|A capture-capable or signature unit must be adjacent.|需要相邻的占领单位或特殊单位。|占領可能なユニットか特別ユニットが隣接している必要があります。
클릭하여 시도|Click to attempt|点击尝试|クリックして試行
이 유닛을 제거해 생산 한도를 확보합니다.|Disband this unit to free a production slot.|解散此单位以腾出生产名额。|このユニットを除去して生産枠を空けます。
장비는 지도에 떨어집니다.|Equipment drops on the map.|装备会掉落在地图上。|装備はマップに落ちます。
거점 점령|Site capture|占领据点|拠点占領
지상 은폐 탐지|Ground stealth detection|探测地面隐蔽单位|地上の隠密探知
차량·거수 견제|Counters vehicles and beasts|克制车辆与巨兽|車両・巨獣対策
전선 돌파|Breakthrough|突破战线|戦線突破
연속 간접 지원|Sustained indirect fire|持续间接火力|継続間接射撃
가교 설치|Build bridges|架桥|架橋
간접 지원|Indirect fire|间接火力|間接射撃
차량·보병 회복|Repair vehicles and infantry|恢复车辆与步兵|車両・歩兵回復
지상 수송|Ground transport|地面运输|地上輸送
주변 지상 피해 3|3 ground splash damage|地面溅射伤害 3|周囲の地上に3ダメージ
항공·비행 특수 유닛 견제|Counters air and flying signatures|克制空军与飞行特殊单位|航空・飛行特別ユニット対策
공중 요격|Air interception|空中拦截|空中迎撃
차량 견제|Counters vehicles|克制车辆|車両対策
차량·수상함 공격|Attacks vehicles and ships|攻击车辆与水面舰艇|車両・水上艦攻撃
공중 수송|Air transport|空中运输|空輸
은폐 제공권|Stealth air superiority|隐形制空|隠密制空
지상 폭격|Ground bombing|对地轰炸|対地爆撃
은폐 범위 폭격|Stealth area bombing|隐形范围轰炸|隠密範囲爆撃
잠수함 탐지·공격|Detects and attacks subs|探测并攻击潜艇|潜水艦探知・攻撃
빠른 비행기 요격|Fast interception|快速拦截|高速迎撃
은폐 탐지|Stealth detection|隐蔽侦测|隠密探知
일반 지상 유닛 수송|Carries standard ground units|运输普通地面单位|一般地上ユニット輸送
아군 항공기 회복|Repairs allied aircraft|恢复友方飞机|味方航空機回復
연안 경비|Coastal patrol|沿岸巡逻|沿岸警備
해상 수송|Naval transport|海上运输|海上輸送
수상 교전·대잠|Surface combat and ASW|水面交战与反潜|水上戦・対潜
잠항|Submerge|潜航|潜航
항공 수송|Aircraft transport|飞机运输|航空機輸送
피격당 피해 1|1 damage per hit|每次受击只受 1 点伤害|被ダメージは1回につき1
적 격파 시 완전 회복|Full heal after a kill|击败敌人后完全恢复|撃破時に全回復
여의봉 1~2칸|Staff range 1–2|金箍棒射程 1～2|如意棒の射程1～2
지상 분신 소환|Summons a ground clone|召唤地面分身|地上に分身召喚
거리 제한 없는 순간이동|Unlimited teleport range|无距离限制传送|テレポート距離無制限
아군 1기 탑승|Carries one ally|搭载一名友军|味方1機搭載
인접 지상·공중 공격|Attacks adjacent ground and air|攻击相邻地面与空中目标|隣接する地上・空中を攻撃
대상 계급에 따라 기본 위력 1~18|Power 1–18 by target rank|威力随目标军衔从 1 到 18|対象階級で威力1～18
인접 아군을 한 계급 승급|Promotes an adjacent ally one rank|使相邻友军晋升一级|隣接する味方を1階級昇進
인접한 적의 현재 체력·병력 20% 흡혈|Drains 20% of adjacent enemy’s current HP|吸取相邻敌人当前生命值或兵力的 20%|隣接する敵の現在体力・兵力を20%吸収
자신의 최대 체력 20% 회복|Heals 20% of own max HP|恢复自身最大生命值的 20%|最大体力の20%を回復
흡혈량이 대상 최대치의 10% 이상이면 공격력·최대 체력 +1|Attack and max HP +1 when drain reaches 10% of target’s max|吸取达到目标最大值的 10% 时，攻击力及最大生命值 +1|吸収が対象の最大値の10%以上なら攻撃力・最大体力+1
체력과 계급이 낮은 인접 적을 회유|Recruits adjacent foes with lower HP and rank|劝降相邻且生命值与军衔较低的敌人|体力と階級が低い隣接敵を説得
특수 유닛 제외|Excludes signature units|特殊单位除外|特別ユニットを除く
1~2칸 공격|Range 1–2|射程 1～2|射程1～2
지상·해상 표적에 광역 피해|Splash on ground and sea strikes|攻击地面及海上目标时造成溅射|地上・海上への攻撃で範囲ダメージ
강력한 인접 공격|Heavy adjacent strike|强力近身攻击|強力な隣接攻撃
지상·해상·공중 타격|Hits land, sea and air|可攻击海陆空单位|陸海空を攻撃
소환 실패 시 체력 -10|Blocked summon costs 10 HP|召唤受阻时生命值 -10|召喚失敗で体力−10
원거리 공격|Ranged attack|远程攻击|遠距離攻撃
인접 아군 회복|Heals adjacent allies|恢复相邻友军|隣接味方を回復
적 마비|Disables enemies|瘫痪敌军|敵を無力化
같은 칸·인접 아군 생산비 50% 할인|Half production cost on and next to this hex|同格与相邻友方据点生产费用减半|足元と隣接味方の生産費を半減
공중 지원|Air support|空中支援|航空支援
인접 아군 공격 +20%|Adjacent allies: attack +20%|相邻友军攻击力 +20%|隣接味方の攻撃+20%
턴 종료 회복|Heals at turn end|回合结束时恢复|ターン終了時に回復
인접 적이 없으면 빈 장비 슬롯에 선물|Gifts gear to an unequipped ally when no enemy is adjacent|相邻无敌军时赠送装备给未装备的友军|隣に敵がいなければ装備なしの味方に贈り物
적 본부를 점령했습니다.|Enemy headquarters captured.|已占领敌方总部。|敵司令部を占領しました。
본부를 잃고 남은 전투 부대가 없습니다.|The headquarters and all remaining forces were lost.|总部已失守，没有剩余战斗部队。|司令部を失い、戦闘部隊も残っていません。
사용 안 함|Off|关闭|オフ
다음 아군 턴부터 빈 인접 칸에 턴당 1기를 생산합니다.|Produces one unit per turn on an empty adjacent hex, starting next turn.|从下个己方回合起，每回合在相邻空格生产一个单位。|次の味方ターンから隣接する空きマスに毎ターン1機生産します。
유닛을 선택하면 매 턴 수입을 받은 뒤 1기를 자동 생산합니다.|Select a unit to produce one automatically after collecting each turn’s income.|选定单位后，每回合收到收入时自动生产一个。|ユニットを選ぶとターン収入の受領後に毎ターン1機を自動生産します。
수입·시설 정지|Income and services disabled|收入与设施停用|収入・施設停止
생산 불가|Production unavailable|无法生产|生産不可
회복 불가|Repair unavailable|无法恢复|回復不可
시설 회복 불가|Facility repair unavailable|设施无法恢复|施設回復不可
점령 유닛은 CEO로 교체|Capturing unit becomes a CEO|占领单位变为 CEO|占領ユニットはCEOに交代
CEO가 다른 상장 회사 점령 시 광휘 장갑병으로 강화|A CEO who captures another listed company becomes a Radiant CEO|CEO 占领另一家上市公司后升级为辉光装甲 CEO|CEOが別の上場企業を占領すると光輝装甲CEOに強化
함정은 인접 해역에 진수합니다.|Ships launch in adjacent waters.|舰船在相邻水域下水。|艦船は隣接水域に進水します。
새 유닛은 다음 턴부터 행동합니다.|New units act next turn.|新单位下回合起可行动。|新ユニットは次のターンから行動できます。
미배정|None|未分配|未配属
북쪽 보급창|North depot|北部补给站|北の補給所
남쪽 마을|South town|南部城镇|南の町
중앙 보급창|Central depot|中央补给站|中央補給所
침수 해역|Flooded waters|淹没水域|浸水海域
진입 불가|No entry|无法进入|進入不可
아군 전력이 소진됐습니다.|Allied forces exhausted.|友军兵力已耗尽。|味方戦力が尽きました。
심판의 검|Judgment Blade|审判之剑|審判の剣
공중(헬기 제외)|Air (excludes helicopters)|空中（不含直升机）|空中（ヘリ以外）
공중(헬기만)|Air (helicopters only)|空中（仅直升机）|空中（ヘリのみ）
해상(수상함만)|Sea (surface only)|海上（仅水面舰艇）|海上（水上艦のみ）
해상(잠수함만)|Sea (submarines only)|海上（仅潜艇）|海上（潜水艦のみ）
공격 가능 대상 없음|No valid targets|没有可攻击目标|攻撃対象なし
방어대 격파|Defender destroyed|防御单位被击破|防御側を撃破
지니의 선공에는 반격할 수 없습니다.|The Genie’s opening attack cannot be countered.|神灯精灵先攻时无法反击。|ジーニーの先攻には反撃できません。
공격대 탐지 불가|Attacker undetected|无法侦测攻击方|攻撃側を探知できません
가교|Bridge|架桥|架橋
수리|Repair|维修|修理
다음 침수 구역|Next flood zone|下一波淹没区|次の浸水区域
생산 가능|Can produce|可生产|生産可能
장착 장비|Equipped gear|已装备物品|装着中の装備
수송 중|Carrying|运输中|輸送中
탑승 가능|Can board|可搭乘|搭乗可能
출격 가능|Can launch|可出击|発進可能
하차 가능|Can unload|可卸载|降車可能
램프 점령 시도 가능|Can claim the lamp|可尝试占领神灯|ランプ占領を試行可能
턴 종료 시 소멸|Expires at turn end|回合结束时消失|ターン終了時に消滅
보물 상자 열기 가능|Can open chest|可打开宝箱|宝箱を開封可能
이동 가능|Can move|可移动|移動可能
위성 배치 가능|Can deploy satellite|可部署卫星|衛星配置可能
정지|Stop|停止|停止
정지 중|Stopping|正在停止|停止中
멈춤|Stop|停止|停止
마비|EMP|瘫痪|麻痺
전황|Report|战况|戦況
지도와 설정|Map and settings|地图和设置|地図と設定
접기|Collapse|收起|折りたたむ
펼치기|Expand|展开|展開
전략|Strategy|战略|戦略
전술|Tactics|战术|戦術
4칸 안에 위성 배치|Place satellite within four hexes|在四格内布置卫星|4マス以内に衛星配置
반경 2칸 적 유닛·시설 2턴 마비|Disables enemy units and sites within two hexes for two turns|瘫痪两格内敌方单位与设施两回合|半径2マスの敵ユニット・施設を2ターン麻痺
공격 기회를 사용해 인접 지상 칸에 분신을 소환합니다. 진영당 최대 2기.|Spend an attack to summon a clone on an adjacent ground hex. Up to two per faction.|消耗攻击行动在相邻地面召唤分身。每阵营最多两个。|攻撃を消費し隣接する地上マスに分身を召喚します。各陣営で最大2機です。
이 유닛을 아군으로 합류|Recruit this unit|招募此单位|このユニットを味方にする
자동 행동 없이 직접 조작합니다.|Control this squad manually.|手动指挥该小队。|この部隊を手動で操作します。
지정한 진영을 공격하고 점령 가능한 유닛으로 거점을 확보합니다. 진영을 지정하지 않으면 모든 적군과 중립 거점이 대상입니다.|Attack the chosen faction and secure sites with capture units. With no faction selected, target any enemy or neutral site.|攻击指定阵营并派可占领单位夺取据点。未指定时，所有敌军和中立据点均为目标。|指定陣営を攻撃し、占領可能なユニットで拠点を確保します。未指定ならすべての敵と中立拠点が対象です。
거점 점령 없이 전장을 순찰하고, 사정권에 들어온 적을 공격합니다.|Patrol and attack enemies in range.|巡逻并攻击射程内的敌人。|戦場を巡回し、射程内の敵を攻撃します。
현재 위치를 지키고 사정권에 있는 적을 공격합니다.|Hold position and attack enemies in range.|坚守当前位置，攻击射程内的敌人。|位置を守り、射程内の敵を攻撃します。
지정 안 함|Any|不限|指定なし
모든 적|All enemies|全部敌军|すべての敵
유닛 상세 정보에서 배정|Assign from unit details|在单位详情中分配|ユニット詳細で配属
대상 진영이 탈락해 명령이 대기 중입니다.|Order paused: the target faction is eliminated.|目标阵营已淘汰，命令暂停。|目標陣営が敗退したため命令を待機します。
빠른 진행 끄기|Turn fast play off|关闭快速推进|高速進行をオフ
빠른 진행 켜기|Turn fast play on|开启快速推进|高速進行をオン
저장 불가|Cannot save|无法保存|保存不可
이전 방식의 작전|Legacy campaign|旧版战役|旧方式の作戦
브라우저에서 로컬 저장을 사용할 수 없습니다.|Local browser storage is unavailable.|无法使用浏览器本地存储。|ブラウザーのローカル保存を利用できません。
저장 데이터가 손상되었거나 버전이 다릅니다. 새 작전은 플레이할 수 있습니다.|This save is damaged or incompatible. You can start a new campaign.|存档已损坏或版本不兼容。可以开始新战役。|セーブが破損しているか、バージョンが異なります。新しい作戦は開始できます。
이 턴을 로컬에 저장하지 못했습니다.|Could not save this turn locally.|无法在本地保存此回合。|このターンをローカルに保存できませんでした。
다음 벡터 연합 턴이 시작될 때 자동 저장합니다.|Autosaves when Vector’s next turn begins.|矢量联盟下回合开始时自动保存。|ベクター同盟の次のターン開始時に自動保存します。
저장된 벡터 연합 턴을 이어서 플레이합니다.|Continuing Vector’s saved turn.|继续矢量联盟已保存的回合。|ベクター同盟の保存ターンを再開します。
잿빛 협곡|Ash Canyon|灰烬峡谷|灰の渓谷
백파 해협|Whitecap Strait|白浪海峡|白波海峡
철교 고지|Ironbridge Heights|铁桥高地|鉄橋高地
너울 군도|Swell Archipelago|涌浪群岛|うねり諸島
황금 분지|Golden Basin|黄金盆地|黄金盆地
안개 고원|Mist Highlands|雾霭高原|霧の高原
새 거점|New sites|新据点|新拠点
강 건너 보급창|Supply depot across the river|河对岸的补给站|対岸の補給所
그중 보급창 1곳|Including one supply depot|其中一个为补给站|うち補給所1か所
새 보급창|New supply depot|新补给站|新しい補給所
주 목표|Main objective|主要目标|主目標
보너스|Bonus|额外奖励|ボーナス
목표 달성|Goal met|目标达成|目標達成
목표 미달|Goal missed|目标未达成|目標未達
벡터 연합 시작 자금 +2 G|Vector starts with +2 G|矢量联盟初始资金 +2 G|ベクター同盟の初期資金+2 G
적군 시작 자금 +3 G|Enemy starts with +3 G|敌军初始资金 +3 G|敵軍の初期資金+3 G
보급창 최대 2곳에서 증원|Reinforces from up to two depots|最多从两个补给站增援|最大2か所の補給所から増援
벡터|Vector|矢量|ベクター
베일|Veil|帷幕|ヴェイル
노바|Nova|新星|ノヴァ
오닉스|Onyx|缟玛瑙|オニキス
공격 가능|Can attack|可攻击|攻撃可能
완료|Done|完成|完了
순간이동|Teleport|传送|テレポート
차량|Vehicles|车辆|車両
`;

const battleReportPatterns=[
  [/^무료 보상에 유닛 추가 (\d+\/\d+)$/,'Unlock progress for unit rewards: {1}','奖励单位解锁进度：{1}','ユニット報酬の解放進捗：{1}'],
  [/^(.+) \(([^()]+)\)$/,'{1} ({2})','{1}（{2}）','{1}（{2}）'],
  [/^(.+) 주변에 배치할 빈칸을 확보하세요\.$/,'Clear a deployment hex next to {1}.','请在{1}旁腾出一个部署格。','{1}の隣に配置用の空きマスを確保してください。'],
  [/^(.+) 창을 닫고 정리한 뒤 다시 열거나 보너스를 포기할 수 있습니다\.$/,'{1} Close this panel and free up space, or skip the bonus.','{1} 可以关闭面板腾出空位后重开，或直接放弃奖励。','{1} パネルを閉じて空きを作ってから再度開くか、ボーナスを放棄できます。'],
  [/^첫 구매 (\d+ G), 이후 (\d+ G)$/,'{1} first, then {2}','首次 {1}，之后 {2}','初回{1}、以降{2}'],
  [/^(\d+)행 (\d+)열$/,'Row {1}, column {2}','第 {1} 行第 {2} 列','{1}行{2}列'],
  [/^(.+) 이동 완료\.$/,'{1} moved.','{1}已移动。','{1}が移動しました。'],
  [/^(.+) 순간이동 완료\.$/,'{1} teleported.','{1}已传送。','{1}がテレポートしました。'],
  [/^(.+) 승급$/,'{1} promoted','{1}晋升','{1}が昇進'],
  [/^(.+) 제거 완료$/,'{1} disbanded','{1}已解散','{1}の除去完了'],
  [/^(.+) 흡수 완료$/,'{1} merged','{1}合并完成','{1}が合流'],
  [/^(.+) 선택$/,'{1} selected','已选择{1}','{1}を選択'],
  [/^(.+) 정보$/,'{1} details','{1}详情','{1}の情報'],
  [/^(.+) 선공$/,'{1} struck first','{1}先攻','{1}が先攻'],
  [/^(.+) 장착$/,'Equipped {1}','已装备{1}','{1}を装備'],
  [/^(.+) 교체$/,'Replace {1}','替换{1}','{1}を交換'],
  [/^(.+) 드랍$/,'Dropped {1}','已掉落{1}','{1}が落ちました'],
  [/^(.+) 보유$/,'Held by {1}','由{1}占领','{1}が保有'],
  [/^(.+?) (.+) (확보|점령 지시|생산)$/, '{1}: {3} — {2}','{1}：{3} — {2}','{1}：{2}・{3}'],
  [/^(.+) 확보$/,'{1} secured','{1}已占领','{1}を確保'],
  [/^(.+) 탈락$/,'{1} eliminated','{1}已淘汰','{1}が敗退'],
  [/^(\d+)번 부대 배정$/,'Assigned to squad {1}','已分配到小队 {1}','第{1}部隊に配属'],
  [/^(\d+)기 손실$/,'{1} units lost','损失 {1} 个单位','{1}機損失'],
  [/^체력 (\d+) 피해$/,'{1} HP lost','损失 {1} 点生命值','体力{1}減少'],
  [/^방어측 (.+)$/,'Defender: {1}','防御方：{1}','防御側：{1}'],
  [/^공격측 (.+)$/,'Attacker: {1}','攻击方：{1}','攻撃側：{1}'],
  [/^반격으로 공격측 (.+)$/,'Counterattack: attacker {1}','反击：攻击方{1}','反撃：攻撃側{1}'],
  [/^인접 적 합계 (\d+) 피해$/,'{1} total splash damage','共造成 {1} 点溅射伤害','周囲の敵に合計{1}ダメージ'],
  [/^거점 (\d+)곳$/,'{1} sites','{1} 个据点','拠点{1}か所'],
  [/^유닛 (\d+)기 파괴$/,'{1} units destroyed','摧毁 {1} 个单位','{1}機破壊'],
  [/^수입 (\+\d+ G)$/,'Income {1}','收入 {1}','収入 {1}'],
  [/^턴 수입 (\+\d+ G)$/,'Turn income {1}','回合收入 {1}','ターン収入 {1}'],
  [/^(\d+) G 사용$/,'Spent {1} G','花费 {1} G','{1} G使用'],
  [/^자동 생산 (\d+)기$/,'Auto-produced {1}','自动生产 {1} 个单位','{1}機を自動生産'],
  [/^행동 가능한 아군 (\d+)개 부대$/,'{1} allied units ready','{1} 个友军单位待命','行動可能な味方{1}部隊'],
  [/^(T\d+)에 복귀$/,'Returns on {1}','于 {1} 回归','{1}に復帰'],
  [/^승리! (.+)$/,'Victory! {1}','胜利！{1}','勝利！{1}'],
  [/^패배\. (.+)$/,'Defeat. {1}','失败。{1}','敗北。{1}'],
  [/^(.+) 차례$/,'{1} turn','{1}回合','{1}のターン'],
  [/^(\d+ G)\. 다음 턴부터 행동합니다\.$/,'{1}. Ready next turn.','{1}。下回合可行动。','{1}。次ターンから行動可能。'],
  [/^(.+?) (.+) 병력 (\d+) 회복$/,'{1}: {2} recovered {3} strength','{1}：{2}恢复 {3} 点兵力','{1}：{2}の兵力が{3}回復'],
  [/^(.+) 체력 (\d+) 회복\.$/,'{1} recovered {2} HP.','{1}恢复 {2} 点生命值。','{1}の体力が{2}回復しました。'],
  [/^(.+) (착함 완료|탑승 완료|하차 완료)\.$/,'{1}: {2}.','{1}：{2}。','{1}：{2}。'],
  [/^공격 또는 (.+)를 선택하세요\.$/,'Choose Attack or {1}.','请选择攻击或{1}。','攻撃または{1}を選んでください。'],
  [/^은폐한 (.+)을 발견했습니다\. 다른 칸을 선택하세요\.$/,'Concealed {1} spotted. Choose another hex.','发现隐蔽的{1}。请选择另一格。','隠密中の{1}を発見しました。別のマスを選んでください。'],
  [/^진영 생산 한도 (\d+)기에 도달했습니다\.$/,'The faction reached its {1}-unit cap.','阵营已达到 {1} 个单位的上限。','陣営の生産上限{1}機に達しました。'],
  [/^(.+) 소환$/,'{1} summoned','已召唤{1}','{1}を召喚'],
  [/^부스트팩 (\d+)개 도착$/,'{1} booster packs arrived','{1} 个补充包已送达','パック{1}個が到着'],
  [/^미획득 장비 (\d+)개 소멸$/,'{1} unclaimed items expired','{1} 件未拾取装备消失','未取得の装備{1}個が消滅'],
  [/^(.+) ↔ (.+) 교전$/,'{1} engaged {2}','{1}与{2}交战','{1}と{2}が交戦'],
  [/^신이 (.+) 중립화$/,'Deity neutralized {1}','神将{1}变为中立','神が{1}を中立化'],
  [/^(.+) 거점 (\d+)곳 확보$/,'{1} secured {2} sites','{1}占领 {2} 个据点','{1}が拠点{2}か所を確保'],
  [/^(.+) 진영에 합류$/,'Joined {1}','加入{1}阵营','{1}陣営に加入'],
  [/^자신 (\d+) 회복$/,'Recovered {1} HP','自身恢复 {1} 点生命值','自分の体力を{1}回復'],
  [/^(.+) 본부$/,'{1} HQ','{1}总部','{1}司令部'],
  [/^(.+) 최종 승리$/,'{1} wins','{1}赢得胜利','{1}が勝利'],
  [/^(.+) 처치로 완전 회복$/,'{1} fully healed after a kill','{1}击败敌人后完全恢复','{1}は敵の撃破で全回復'],
  [/^흡수 코어로 (\d+) 회복$/,'Siphon core restored {1} HP','吸收核心恢复 {1} 点生命值','吸収コアで体力を{1}回復'],
  [/^(.+) 잔존 부대는 전투를 계속합니다\.$/,'Remaining {1} units fight on.','{1}的剩余部队继续作战。','{1}の残存部隊は戦闘を続けます。'],
  [/^램프 점령 (?:(.+) )?(\d+\/\d+)$/,'Lamp claim {2} {1}','占领神灯 {2} {1}','ランプ獲得 {2} {1}'],
  [/^(.+)을 전장에 떨어뜨렸습니다\.$/,'Dropped {1} on the battlefield.','{1}已掉落在战场上。','{1}が戦場に落ちました。'],
  [/^선공으로 격파 시 체력·병력 (\d+) 회복$/,'Restore {1} HP or strength on an attacking kill','先攻击败敌人时恢复 {1} 点生命值或兵力','先攻で撃破すると体力・兵力を{1}回復'],
  [/^(공격|방어|이동) (\+\d+)$/,'{1} {2}','{1} {2}','{1} {2}'],
  [/^산타의 선물: (.+)$/,'Santa’s gift: {1}','圣诞老人的礼物：{1}','サンタの贈り物：{1}'],
  [/^(\d+)턴$/,'{1} turns','{1} 回合','{1}ターン']
];

const compactTranslations={
  '부스트팩':{en:'Packs',zh:'卡包',ja:'パック'},
  '다음 아군':{en:'Ally',zh:'友军',ja:'味方'},
  '다음 증원':{en:'Base',zh:'基地',ja:'拠点'},
  '아군 편성':{en:'Roster',zh:'编成',ja:'編成'}
};

const structuredUiPatterns=[
  [/^(\d+)칸$/,'{1} hexes','{1} 格','{1}マス'],
  [/^사거리 ([\d~]+)칸$/,'Range {1}','射程 {1} 格','射程{1}マス'],
  [/^공격 대상 (.+)$/,'Targets: {1}','攻击目标：{1}','攻撃対象：{1}'],
  [/^체력 (\d+(?:\/\d+)?)$/,'HP {1}','生命值 {1}','体力 {1}'],
  [/^−(\d+) 체력$/,'−{1} HP','−{1} 生命值','体力−{1}'],
  [/^−(\d+)기$/,'−{1} units','−{1} 个单位','−{1}機'],
  [/^(\d+)기 잔존$/,'{1} remaining','剩余 {1} 个单位','残り{1}機'],
  [/^공격측 (.+) \/ 방어측 (.+)$/,'Attacker: {1} / Defender: {2}','攻击方：{1}／防御方：{2}','攻撃側：{1}／防御側：{2}'],
  [/^인접 적 (\d+) 피해$/,'Nearby enemies took {1} damage','附近敌军受到 {1} 点伤害','周囲の敵に{1}ダメージ'],
  [/^받는 반격 (\d+)$/,'Counter damage {1}','反击伤害 {1}','反撃ダメージ {1}'],
  [/^장착 장비 (.+)$/,'Gear: {1}','已装备：{1}','装備：{1}'],
  [/^(.+) 수송 중$/,'Carrying {1}','正在运输{1}','{1}を輸送中'],
  [/^(.+) 가능$/,'{1} available','可以{1}','{1}可能'],
  [/^심판의 검 1~18$/,'Judgment Blade 1–18','审判之剑 1～18','審判の剣 1～18'],
  [/^흡혈 성장 공격력 (\+\d+)$/,'Drain growth: attack {1}','吸血成长：攻击力 {1}','吸血成長：攻撃力{1}'],
  [/^차량 (\+\d+)$/,'Vehicles {1}','对载具 {1}','車両に{1}'],
  [/^특수 상성 (.+)$/,'Signature matchup: {1}','特殊克制：{1}','特別ユニットへの相性：{1}'],
  [/^(.+) (\+\d+)$/,'{1} {2}','{1} {2}','{1} {2}'],
  [/^턴당 (\d+ G)$/,'{1} per turn','每回合 {1}','毎ターン{1}'],
  [/^보유 골드 상한 (\d+ G)$/,'Gold cap {1}','金币上限 {1}','資金上限{1}'],
  [/^생산 계급 (.+)$/,'Production rank: {1}','生产军衔：{1}','生産階級：{1}'],
  [/^(.+) 추가 생산$/,'Produce another {1}','再生产{1}','{1}を追加生産'],
  [/^점령 (\d+\/2) \((.+)\)$/,'Capture {1} ({2})','占领 {1}（{2}）','占領{1}（{2}）'],
  [/^점령 완료 시 현재 병력·체력 (\d+)% 손실 \(최소 1 생존\)$/,'Capture costs {1}% of current strength or HP (at least 1 survives)','占领时损失当前兵力或生命值的 {1}%（至少剩余 1）','占領時に現在の兵力・体力が{1}%減少（最低1残る）'],
  [/^(\d+)기 한도에 도달했습니다\. 보유 수가 줄어들면 자동 생산을 재개합니다\.$/,'Reached the {1}-unit cap. Auto production resumes when a slot opens.','达到 {1} 个单位上限。有空位时恢复自动生产。','上限の{1}機に達しました。空きができると自動生産を再開します。'],
  [/^소환 유닛 최대 (\d+)기$/,'Up to {1} summons','最多召唤 {1} 个单位','召喚上限{1}機'],
  [/^(\d+)턴 후 재사용$/,'Ready in {1} turns','{1} 回合后可再用','{1}ターン後に再使用'],
  [/^위성 (\d+)턴$/,'Satellite: {1} turns','卫星：{1} 回合','衛星：{1}ターン'],
  [/^소환 (\d+\/\d+)기$/,'Summons {1}','召唤 {1}','召喚{1}機'],
  [/^탑승 (.+)$/,'Board: {1}','搭乘：{1}','搭乗：{1}'],
  [/^(.+) 부대를 영구 제거할까요\?$/,'Permanently disband {1}?','永久解散{1}？','{1}を完全に除去しますか？'],
  [/^(\d+)파전$/,'{1} factions','{1} 方交战','{1} 陣営戦'],
  [/^(\d+)점$/,'{1} pts','{1} 分','{1}点'],
  [/^\(\+(\d+)점\)( ✓)?$/,'(+{1} pts){2}','（+{1} 分）{2}','（+{1}点）{2}'],
  [/^적군 교전 (\d+)회$/,'{1} enemy engagements','敌军交战 {1} 次','敵交戦{1}回'],
  [/^(T\d+) 정산$/,'{1} results','{1} 结算','{1}集計'],
  [/^(T\d+) 시작까지 (.+) (\d+)곳 유지$/,'Hold {3} {2} until {1}','在 {1} 前维持 {3} 个{2}','{1}まで{2}を{3}か所維持'],
  [/^주 목표 (\d+\/\d+)곳$/,'Main goal: {1} sites','主目标：{1} 个据点','主目標：{1}か所'],
  [/^([^ ]+) (\d+\/\d+)$/,'{1} {2}','{1} {2}','{1} {2}'],
  [/^([^ ]+) (\d+)기$/,'{1}: {2} units','{1}：{2} 个单位','{1}：{2}機'],
  [/^([^ ]+) (\d+) G$/,'{1} {2} G','{1} {2} G','{1} {2} G'],
  [/^이동 (완료|순간이동)$/,'Move: {1}','移动：{1}','移動：{1}'],
  [/^공격 (완료|재장전 중|가능)$/,'Attack: {1}','攻击：{1}','攻撃：{1}'],
  [/^(.+) \(탈락\)$/,'{1} (eliminated)','{1}（已淘汰）','{1}（敗退）'],
  [/^성장 없음 \(필요 (\d+)\)$/,'No growth (needs {1})','未成长（需 {1}）','成長なし（必要量{1}）'],
  [/^피해 (\d+)$/,'Damage {1}','伤害 {1}','ダメージ {1}'],
  [/^회복 (\d+)$/,'Heal {1}','恢复 {1}','回復 {1}'],
  [/^(\d+(?:\.\d+)?)배$/,'{1}×','{1}×','{1}倍'],
  [/^(.+) (\(\+\d+점\))( ✓)?$/,'{1} {2}{3}','{1} {2}{3}','{1} {2}{3}'],
  [/^이번 작전의 아군은 (.+) 진영입니다\. 특수 유닛은 (.+)입니다\. 본부에서 첫 구매 (\d+ G), 이후 (\d+ G)로 생산할 수 있습니다\.$/,'You command {1}. Your signature unit is {2}. Produce it at HQ for {3} the first time and {4} afterwards.','你指挥{1}阵营。特殊单位为{2}，可在总部生产，首次 {3}，之后 {4}。','味方は{1}陣営です。特別ユニットは{2}で、司令部で初回{3}、以降{4}で生産できます。'],
  [/^(.+) (\d+) 피해$/,'{1} took {2} damage','{1}受到 {2} 点伤害','{1}に{2}ダメージ'],
  [/^(.+) (\d+)$/,'{1} {2}','{1} {2}','{1} {2}'],
  [/^저장된 벡터 연합 턴 (T\d+)$/,'Saved Vector turn {1}','已保存矢量联盟回合 {1}','保存済みベクター同盟ターン{1}']
];
