/* 英文介面的對照表。只把畫面上的字換成英文，資料仍以中文儲存；沒有列在這裏的字照原樣顯示。
   管理後台只有中文。新增或修改畫面文字時，執行 tests/i18n-check.js 看有沒有漏掉的字串。 */
(function(){
const D={
// 共用
'適婚聖徒交通平台':'Marriage Fellowship','在主裏成家':'Building a home in the Lord','適婚聖徒':'Saints','父老':'Serving ones','登入頁':'Sign-in page',
'首頁':'Home','我的資料':'My profile','為我推薦':'For me','信息選讀':'Messages','見證選集':'Testimonies','資料庫':'Database','我服事的聖徒':'Saints in my care',
'登入':'Sign in','登出':'Sign out','關閉':'Close','回上一頁':'Back','開啟':'Open','更新紀錄':'What’s new','我的帳號':'My account','隱私說明':'Privacy',
'配對方式與資料保護':'How matching works and how data is protected','安裝到手機主畫面':'Add to home screen','撥電話':'Call','請選擇':'Choose','其他':'Other','不限':'Any','都可以':'Either is fine',
'弟兄':'Brother','姊妹':'Sister','弟兄與姊妹':'Brothers and sisters','本人':'The saint','資料':'Information','看得到':'Visible','不顯示':'Hidden','不公開':'Private',
'@適婚聖徒交通平台首頁':'Marriage Fellowship home','@我的帳號':'My account','@主選單':'Main menu','@晨光裏亮著燈的小屋':'A small house with its lights on at dawn','@必填完成度':'Required fields completed',
// 登入與首頁
'把心願交託給主，也交託給您信任的父老。':'Commit your desire to the Lord, and to the serving one you trust.','登入後開始':'Sign in to begin','用 LINE 登入':'Sign in with LINE',
'第一次登入就會建立帳號。同一個人可以把 LINE 和 Google 綁在一起。':'Your account is created the first time you sign in. You can link both LINE and Google to the same account.',
'這是示範模式，請從上方選一個身分進入。':'This is demo mode. Choose a role above to enter.','登入已過期，請重新登入。':'Your sign-in has expired. Please sign in again.',
'網站準備中':'Getting ready','再過一會兒就能使用。':'The site will be available shortly.',
'願主親自帶領您的每一步。':'May the Lord Himself lead your every step.','先把資料填好':'Start by filling in your profile','分九步填寫，可以隨時存起來、下次再填。':'There are nine steps. You can save at any time and continue later.',
'您信託的父老確認後，資料才會交給服事的父老們。':'Your profile is passed to the serving ones only after the serving one you entrust confirms it.','在禱告和交通裏，等候主的帶領。':'In prayer and fellowship, wait for the Lord’s leading.',
'開始填寫':'Start','已經有打好的資料？第一步可以直接貼上帶入。':'Already have your information typed up? You can paste it in at step one.','繼續填寫':'Continue','等候父老確認':'Waiting for your serving one to confirm',
'父老已確認':'Confirmed by your serving one','開放推薦中':'Open to recommendations','交通中':'In fellowship','暫停':'Paused','資料已經就緒':'Your profile is ready',
'父老們正在為您禱告、留意合適的對象。':'The serving ones are praying for you and watching for a suitable match.','看為我推薦':'See recommendations','我的狀態':'My status','@我的狀態':'My status',
'開始交通後請改成「交通中」，就不會再被推薦給別人。':'Once you begin fellowship with someone, change this to “In fellowship” so you are no longer recommended to others.',
'狀態改回「開放推薦中」，就會重新列入推薦。':'Change your status back to “Open to recommendations” to be included again.',
'我信託的服事父老':'The serving one I entrust','被推薦給別人時，對方只會看到這位父老的姓名與電話。':'When you are recommended to someone, they see only this serving one’s name and phone number.','更換父老':'Change serving one','（還沒填服事者）':'(no serving one yet)','電話還沒登錄':'No phone number on file',
'您的資料受到保護':'Your information is protected','姓名、電話和健康資料不公開，只有您信託的父老與負責婚姻服事的弟兄看得到。':'Your name, phone number and health information are private. Only the serving one you entrust and the brothers responsible for the marriage service can see them.',
'被推薦的一方，只會看到您父老的姓名與電話，看不到您的任何資料。':'The person you are recommended to sees only your serving one’s name and phone number, and nothing about you.','資料隨時可以修改、暫停，或整筆刪除。':'You can edit, pause or delete your profile at any time.',
'刪除我的全部資料':'Delete all my information','已綁定，之後兩種方式都能登入。':'Linked. You can now sign in either way.','兩種登入方式雙向綁定後，兩邊的帳號與聖徒資料會自動合併成一個帳號；站長可以查看每個人的完整使用紀錄，也能停權與恢復權限。':'After linking both sign-in methods, the two accounts and their information are merged automatically into one account; the site owner can view each person’s full activity record and suspend or restore access.','已綁定並自動合併兩邊帳號與聖徒資料，現在統一為單一帳號。':'Linked. Both accounts and their information have been merged into a single account.','兩邊如果各有帳號或聖徒資料，加綁後會自動合併成同一個帳號（1 人＝1 列）。':'If both sides already have an account or information, linking merges them into one account.','這個帳號已被停權，無法使用，請聯絡站長':'This account has been suspended. Please contact the site owner.',
// 表單
'基本資料':'Basic information','得救與召會生活':'Salvation and church life','向主的心願':'Aspiration toward the Lord','學經歷與工作':'Education and work','外型、健康與照片':'Appearance, health and photos','家庭背景':'Family background','對成家的想法':'Thoughts on family life','希望對象的條件':'What I hope for in a spouse','信託的服事父老':'Entrusted serving one',
'姓名和電話不公開，只有您信託的父老與負責婚姻服事的弟兄看得到。':'Your name and phone number are private. Only the serving one you entrust and the brothers responsible for the marriage service can see them.','的是必填。':'are required.',
'已經有打好的資料？先帶入':'Already have your information typed up? Bring it in first','把資料文字貼進來，或選一張照片、一個 PDF 或 Word 檔，系統先填好能辨識的欄位，其餘空格再補。':'Paste the text, or choose a photo, a PDF or a Word file. The fields that can be recognized are filled in for you; fill in the rest yourself.',
'貼上資料文字':'Paste your text','辨識並帶入':'Recognize and fill in','選擇照片或檔案':'Choose a photo or file','@例：1.姓名：……　2.籍貫：……':'e.g. 1.姓名：……　2.籍貫：……',
'可以選照片、PDF、Word（.docx）或文字檔。辨識在您這台手機或電腦上進行，檔案不會上傳。打字的資料辨識得比較準；手寫的表格容易認錯，帶入後請逐欄檢查。':'You can choose a photo, a PDF, a Word (.docx) file or a text file. Recognition runs on your own phone or computer; the file is not uploaded. Typed text is recognized more accurately; handwritten forms are often misread, so check every field afterwards. Recognition works on Chinese forms.',
'這一欄是必填':'This field is required','請勾選這一項':'Please tick this box','自動帶入':'Filled in','其他父老只看年次':'Others see birth year only','會顯示給被推薦者':'Shown to the other party','由我決定':'I decide',
'已儲存':'Saved','有還沒儲存的修改':'Unsaved changes','儲存，下一步':'Save and continue','儲存並送出':'Save and submit','上一步':'Back',
'姓名':'Name','弟兄或姊妹':'Brother or sister','@弟兄或姊妹':'Brother or sister','出生年月日':'Date of birth','籍貫／國籍':'Ancestral home / nationality','@例：台灣':'e.g. Taiwan','手機':'Mobile phone','現居縣市':'City or county of residence',
'台中市':'Taichung City','彰化縣':'Changhua County','南投縣':'Nantou County','苗栗縣':'Miaoli County','雲林縣':'Yunlin County','台北市':'Taipei City','新北市':'New Taipei City','桃園市':'Taoyuan City','新竹縣市':'Hsinchu','嘉義縣市':'Chiayi','台南市':'Tainan City','高雄市':'Kaohsiung City','屏東縣':'Pingtung County','宜蘭縣':'Yilan County','花蓮縣':'Hualien County','台東縣':'Taitung County','基隆市':'Keelung City','離島':'Outlying islands','海外':'Overseas',
'婚姻狀況':'Marital status','@婚姻狀況':'Marital status','未婚':'Never married','曾有婚姻':'Previously married',
'受浸年月日':'Date of baptism','至少填年':'At least the year','@例：2009 或 2009.07.19':'e.g. 2009 or 2009.07.19','所在召會':'Church','大區':'District','小區':'Sub-district','@例：30':'e.g. 30',
'召會生活情形':'Church life','@召會生活情形':'Church life','有服事':'Serving','正常聚會':'Meeting regularly','偶爾聚會':'Meeting occasionally',
'固定參加的聚會':'Meetings I attend regularly','@固定參加的聚會':'Meetings I attend regularly','主日聚會':'Lord’s Day meeting','禱告聚會':'Prayer meeting','小排':'Small group','青職排':'Young working saints’ group','晨興':'Morning revival','福音出訪':'Gospel visitation','家聚會':'Home meetings',
'配搭服事':'Services I coordinate in','@配搭服事':'Services I coordinate in','兒童':'Children','青少年':'Young people','大專':'College students','青職':'Young working saints','福音':'Gospel','書報':'Literature','司琴／詩歌':'Piano / hymns','影音':'Audio-visual','整潔':'Cleaning','飯食':'Meals','小區或排的負責':'Responsible for a district or group',
'參加過的特會、成全、訓練':'Conferences, perfecting and trainings attended','@參加過的特會、成全、訓練':'Conferences, perfecting and trainings attended','特會':'Conferences','週三成全班':'Wednesday perfecting class','週末開展成全班':'Weekend propagation perfecting class','全時間訓練':'Full-time training','壯年班訓練':'Middle-age training','青年短期訓練':'Short-term youth training','尚未參加過':'None yet',
'召會生活與配搭服事情形':'About my church life and service','@目前在哪裏聚會、參加哪些聚會、配搭哪些服事':'Where you meet, which meetings you attend and what you serve in',
'心願（可複選）':'Aspirations (choose any)','@心願（可複選）':'Aspirations (choose any)','心願':'Aspirations','一生愛主事奉主':'Love and serve the Lord all my life','打開家服事':'Open my home to serve','服事青年人':'Serve the young people','服事兒童':'Serve the children','福音與牧養':'Gospel and shepherding','全時間服事':'Serve full time','海外開展':'Propagation overseas','帶職事奉':'Serve while working','跟上一年七次特會':'Follow the seven feasts each year',
'全時間服事的心願':'Aspiration to serve full time','@全時間服事的心願':'Aspiration to serve full time','有心願':'Yes','願意尋求':'Willing to seek','目前沒有':'Not at present','向主心願（自述）':'My aspiration toward the Lord (in my own words)','@用自己的話寫下向主的心願、心志與奉獻':'In your own words: your aspiration, resolve and consecration toward the Lord',
'最高學歷':'Highest education','@最高學歷':'Highest education','高中':'High school','五專':'Junior college','大學':'University','研究所':'Graduate school','博士':'Doctorate','學校與科系':'School and major',
'職業類別':'Occupation','製造業':'Manufacturing','科技業':'Technology','服務業':'Services','金融業':'Finance','軍公教':'Military / civil service / teaching','醫療':'Medical','教育':'Education','全時間':'Full-timer','自營':'Self-employed','學生':'Student','待業':'Between jobs','工作內容／職稱':'Work / job title',
'專長':'Skills','@專長':'Skills','英語':'English','日語':'Japanese','其他外語':'Other languages','鋼琴／司琴':'Piano','吉他':'Guitar','其他樂器':'Other instruments','烹飪':'Cooking','文書簡報':'Documents and slides','程式設計':'Programming','開車':'Driving','其他專長':'Other skills',
'興趣':'Interests','@興趣':'Interests','運動':'Sports','爬山露營':'Hiking and camping','音樂':'Music','閱讀':'Reading','旅行':'Travel','烹飪烘焙':'Cooking and baking','攝影':'Photography','手作':'Crafts','動物':'Animals','電影影集':'Films and series','其他興趣':'Other interests',
'個性':'Personality','@個性':'Personality','內向':'Introverted','適中':'In between','外向':'Outgoing','個性自述':'About my personality','@例：親切大方、情緒穩定':'e.g. warm and steady',
'健康資料不公開，只有您信託的父老與負責婚姻服事的弟兄看得到。':'Health information is private. Only the serving one you entrust and the brothers responsible for the marriage service can see it.',
'身高（公分）':'Height (cm)','體重（公斤）':'Weight (kg)','身高':'Height','體重':'Weight','個人或家族遺傳疾病':'Personal or hereditary conditions','@個人或家族遺傳疾病':'Personal or hereditary conditions','無／不清楚':'None / not sure','高血壓':'High blood pressure','心臟病':'Heart disease','憂鬱症':'Depression','癌症':'Cancer','健康補充說明':'More about health',
'照片（個人及團體，2 至 3 張）':'Photos (individual and group, 2 to 3)','照片':'Photos','加一張照片':'Add a photo','刪除':'Delete','照片給誰看':'Who can see my photos','@照片給誰看':'Who can see my photos','開放給所有父老':'All serving ones',
'照片只有您信託的父老和負責婚姻服事的弟兄看得到；下面選「開放給所有父老」，名單上的其他父老才看得到。被推薦的一方看不到照片。':'Only the serving one you entrust and the brothers responsible for the marriage service can see your photos. Choose “All serving ones” below to let the other listed serving ones see them too. The person you are recommended to never sees your photos.',
'照片請回到這位聖徒的資料頁查看。':'See this saint’s profile page for photos.','本人已開放給名單上的父老。請不要轉傳。':'The saint has opened these to the listed serving ones. Please do not forward them.','本人沒有開放給其他父老。請不要轉傳。':'The saint has not opened these to other serving ones. Please do not forward them.','本人同意開放給服事的父老，請不要轉傳。':'The saint agreed to share these with the serving ones. Please do not forward them.',
'家庭成員':'Family members','@例：父、母、兄':'e.g. father, mother, older brother','父母是否得救':'Are your parents saved','@父母是否得救':'Are your parents saved','都已得救':'Both saved','父親已得救':'Father saved','母親已得救':'Mother saved','尚未得救':'Not yet saved','其他家人得救情形':'Other family members’ salvation',
'家人對信主的態度':'Family’s attitude toward the faith','@家人對信主的態度':'Family’s attitude toward the faith','接受':'Accepting','不反對':'Not opposed','反對':'Opposed','態度補充說明':'More about their attitude','父母居住縣市':'Where my parents live','@例：彰化縣':'e.g. Changhua County','父母的工作':'Parents’ work',
'若成家，居住的考量':'Living arrangements after marriage','@若成家，居住的考量':'Living arrangements after marriage','需要、可以與家人同住':'Need to, or can, live with family','希望夫妻自己住':'Prefer to live as a couple','希望成家的地點':'Where I hope to settle',
'若成家，希望的配搭服事方式':'How I hope to serve after marriage','@若成家，希望的配搭服事方式':'How I hope to serve after marriage','願意打開家服事':'Willing to open our home','願意配搭服事（不方便打開家）':'Willing to serve (opening our home is difficult)','再禱告看看':'Still praying',
'對生養兒女的想法':'Thoughts on having children','@對生養兒女的想法':'Thoughts on having children','希望有孩子':'Hope to have children','順其自然':'As the Lord leads','對家的期許和盼望':'My hopes for our home',
'請禱告後填寫，結果讓神作主。':'Pray before filling this in, and leave the outcome to God.','對方最多比我大幾歲':'Older than me by at most (years)','對方最多比我小幾歲':'Younger than me by at most (years)','對方身高':'Height','@對方身高':'Height','比我高':'Taller than me','比我矮':'Shorter than me','指定範圍':'A range',
'對方學歷':'Education','@對方學歷':'Education','大學以上':'University or above','研究所以上':'Graduate school or above',
'條件（一定要有）':'Must have','@條件（一定要有）':'Must have','更好的條件（有更好）':'Good to have','@更好的條件（有更好）':'Good to have','不能接受':'Cannot accept','@不能接受':'Cannot accept','條件':'Must have',
'穩定聚會':'Meets steadily','愛主、願意服事聖徒':'Loves the Lord and is willing to serve the saints','願意打開家':'Willing to open the home','有穩定工作':'Has a steady job','參加過全時間訓練':'Attended the full-time training','父母已得救':'Parents are saved','願意生養兒女':'Willing to have children','在台中成家':'Will settle in Taichung','會司琴或樂器':'Plays piano or an instrument','外語能力':'Speaks a foreign language','有全時間或海外開展的心願':'Has an aspiration for full-time service or overseas propagation',
'沒有穩定聚會':'Does not meet steadily','不方便打開家':'Cannot open the home','沒有穩定工作':'No steady job','家人反對信主':'Family opposes the faith','其他條件（自述）':'Other conditions (in my own words)',
'像「眼神明亮」「看得順眼」這類條件，系統無法計分，會原文交給父老參考。':'Conditions such as “bright eyes” or “pleasant to look at” cannot be scored; they are passed to the serving ones as written.',
'這位父老的姓名與電話，會顯示給被推薦的一方作為聯絡窗口。':'This serving one’s name and phone number are shown to the other party as the contact.','父老姓名':'Serving one’s name','父老電話':'Serving one’s phone','父老 LINE ID':'Serving one’s LINE ID','第二位服事者（例如父老的姊妹）':'Second serving one (e.g. his wife)','第二位服事者電話':'Second serving one’s phone','填表人（代填時才填）':'Filled in by (only if on someone’s behalf)',
'我已經和這位父老交通過，他願意作我的聯絡窗口。':'I have fellowshipped with this serving one, and he is willing to be my contact.','我同意把以上資料（含健康資料）提供給負責婚姻服事的弟兄和父老，只用在婚姻服事；我可以隨時修改、暫停或刪除。':'I agree to provide the information above (including health information) to the brothers responsible for the marriage service and the serving ones, for the marriage service only. I can edit, pause or delete it at any time.',
// 為我推薦
'可以去找哪位父老交通':'Which serving one to fellowship with','這裏只會出現對方父老的姓名與電話，不會出現對方的資料。':'Only the other party’s serving one’s name and phone number appear here, never their profile.','建議先和您自己的父老':'We suggest you first fellowship with your own serving one,',
'交通，再由兩位父老彼此聯絡。推薦是成對的，對方也會看到您父老的姓名與電話。':', and then let the two serving ones contact each other. Recommendations are mutual: the other party also sees your serving one’s name and phone number.',
'一':'1','二':'2','三':'3','請與這位父老交通':'Please fellowship with this serving one','聯絡時告訴父老這個編號：':'When you make contact, give the serving one this code:','，他就知道是哪一位聖徒。':' so he knows which saint it is.','這次先不考慮':'Not this time','看對方條件':'View details','收起建議':'Hide suggestions',
'讀取中……':'Loading…','填完資料、父老確認後，才會列入推薦。':'You will be included in recommendations once your profile is complete and your serving one has confirmed it.','去填寫':'Fill in my profile',
'推薦功能準備中':'Recommendations are being prepared','資料正在累積，服事的父老們也在禱告中。開放之後，這裏會告訴您可以去找哪位父老交通。':'Profiles are still being gathered, and the serving ones are praying. Once this opens, it will tell you which serving one to fellowship with.',
'資料還沒填完':'Your profile is not complete yet','必填欄位都填完、父老確認後，才會列入推薦。':'You will be included once every required field is filled in and your serving one has confirmed.','您信託的父老確認後，資料才會列入推薦。':'You will be included once the serving one you entrust has confirmed.',
'目前不在推薦名單內':'You are not on the recommendation list right now','回首頁把狀態改成「開放推薦中」，就會重新列入。':'Go to Home and change your status to “Open to recommendations” to be included again.','回首頁':'Go to Home','資料累積中':'Gathering profiles',
'這位也是您自己的父老。':'This is also your own serving one.','目前沒有合適的推薦。過一段時間再回來看看，也可以和父老交通是否放寬條件。':'There is no suitable recommendation right now. Check back later, or fellowship with your serving one about widening your conditions.',
'四':'4','五':'5','父老入口':'Serving ones','沒有符合的資料。':'Nothing matches.','（姓名未填）':'(name not filled in)','儲存':'Save',
'目前沒有契合度達標的對象（對方要在「開放推薦中」且已確認）。':'No one reaches the matching threshold right now (the other party must be open to recommendations and confirmed).',
'還沒有聖徒對應到您的名字。':'No saints are linked to your name yet.','如果有聖徒已經填您為服事者卻沒有出現，請聯絡負責婚姻服事的弟兄。':'If a saint has named you as their serving one but does not appear here, please contact the brothers responsible for the marriage service.',
'綱目與信息':'Outlines and messages','見證':'Testimonies','兩種都綁定後，用哪一種登入都是同一個帳號。':'Once both are linked, either one signs you in to the same account.','Google 登入準備中':'Google sign-in is getting ready',
'網站暫時開不起來':'The site cannot be opened right now','請重新整理頁面，或稍後再試。':'Reload the page, or try again later.','英文介面載入失敗，請再試一次。':'The English interface could not be loaded. Please try again.',
'本人已開放給名單上的父老。':'The saint has opened these to the listed serving ones.','本人沒有開放給其他父老。':'The saint has not opened these to other serving ones.','請不要轉傳。':'Please do not forward them.',
// 選讀
'婚姻異象信息選讀':'Messages on the vision of marriage','關於婚姻異象的職事信息，供適婚聖徒與父老一同追求。':'Ministry messages on the vision of marriage, for the saints and the serving ones to pursue together.','內容預備中':'Content is being prepared','上傳後，篇目會依序列在這裏。':'Titles will be listed here in order once they are uploaded.','版面範例':'Layout sample',
'婚姻見證選集':'Testimonies of marriage','弟兄姊妹在主裏成家的見證，收錄「水深之處」文字與影音見證，可直接於本站閱讀。':'Testimonies of brothers and sisters who built a home in the Lord, with text and video testimonies from Luke54 readable right here.','結婚之後，在婚姻生活裏的學習與蒙恩。':'Lessons and grace in married life after the wedding.','婚姻修復與更新':'Restoration & Renewal','走過衝突、裂痕或低谷，在主裏重新得著挽回與更新。':'Walking through conflict, hurt, or valleys and finding restoration in the Lord.','「水深之處」頻道的夫婦專訪：已整理為去口語化文章並於文末嵌入播放畫面，也可直接點縮圖播放。':'Couple interviews from the Luke54 YouTube channel: edited into readable articles with the video embedded at the end, or tap the thumbnail to play.','這些見證出自福音網站「':'These testimonies come from the gospel site ','」和它的 YouTube 頻道。點篇名可直接在網站裏閱讀；影音見證也整理了逐字稿文章並在文末嵌入影片。':' and its YouTube channel. Tap any title to read here; video testimonies include edited articles with the player below.','閱讀文章':'Read article','觀看見證影片':'Watch the testimony video','原文出處：':'Original source: ','查看原始連結':'View original','見證選集收錄「水深之處」六十一篇文字婚姻見證全文，並將九支 YouTube 夫婦專訪轉為去口語化文章且於文末嵌入播放畫面，分成五類直接於站內閱讀。':'Testimonies now include 61 full-text marriage testimonies from Luke54 and 9 YouTube couple interviews edited into readable articles with embedded players, organized into five categories.','弟兄姊妹在主裏成家的見證。':'Testimonies of brothers and sisters who built a home in the Lord.','綱目與信息的排版樣式，內容為示意文字':'Layout for outlines and messages; the text is a placeholder','見證的排版樣式，內容為示意文字':'Layout for testimonies; the text is a placeholder',
'改楷體':'Kai typeface','改明體':'Ming typeface','換底色':'Background','@閱讀工具':'Reading tools','@字縮小':'Smaller text','@字放大':'Larger text',
// 說明
'推薦之後怎麼作':'What to do after a recommendation','系統按契合度列出最多三位，只顯示對方父老的姓名、電話與一個編號。推薦是成對的，對方也會看到您父老的姓名與電話。':'Up to three are listed in order of match, showing only the other party’s serving one’s name, phone number and a code. Recommendations are mutual: the other party also sees your serving one’s name and phone number.',
'先和自己的父老交通，再由兩位父老彼此聯絡；父老用編號就能查到是哪一位聖徒。':'First fellowship with your own serving one; then the two serving ones contact each other. With the code a serving one can find which saint it is.','父老看過雙方條件、禱告後，再決定要不要安排認識。':'After reviewing both sides and praying, the serving ones decide whether to arrange an introduction.','開始交通後，把狀態改成「交通中」，就不會再被推薦。':'Once fellowship begins, change your status to “In fellowship” and you will no longer be recommended.',
'誰看得到什麼':'Who can see what','信託父老與負責服事的弟兄':'Entrusted serving one and responsible brothers','其他父老':'Other serving ones','被推薦的聖徒':'The recommended saint','姓名、電話、LINE':'Name, phone, LINE','年齡、學經歷、召會生活、心願、家庭、成家想法、對象條件':'Age, education and work, church life, aspirations, family, thoughts on family life, hopes for a spouse','健康資料':'Health information','本人開放才看得到':'Only if the saint opens them','信託父老的姓名與電話':'Entrusted serving one’s name and phone',
'契合度怎麼算':'How the match is calculated','主觀的條件（例如看得順眼、眼神明亮）不計分，原文交給父老參考。分數只是幫助父老縮小範圍，結果讓神作主。':'Subjective conditions (such as “pleasant to look at” or “bright eyes”) are not scored; they are passed to the serving ones as written. The score only helps the serving ones narrow things down; the outcome is in God’s hands.',
'先排除不合適的情形（年齡差超出任一方填的範圍、符合任一方的「不能接受」），再就十個項目計分：年齡、外型（身高）、學歷、工作、召會生活與受成全、向主的心願與奉獻、成家的想法、家庭背景、個性、興趣與專長。雙方各算一次再合併，兩邊都合適才會排在前面。':'Unsuitable cases are excluded first (an age gap outside either side’s range, or anything on either side’s “Cannot accept” list). Ten items are then scored: age, appearance (height), education, work, church life and perfecting, aspiration and consecration toward the Lord, thoughts on family life, family background, personality, and interests and skills. Each side is scored and the two are combined, so only matches that suit both sides rank highly.',
'資料保護':'Data protection','送出前要勾選同意，資料只用在婚姻服事。':'You must tick your agreement before submitting. The information is used only for the marriage service.','本人可以隨時修改、暫停，或刪除全部資料。':'You can edit, pause or delete all of your information at any time.','配對在後端計算，別人的手機拿不到您的資料。':'Matching is calculated on the server; no one else’s phone receives your information.','每一次查看、修改與匯出都留有紀錄。':'Every view, change and export is logged.','看得到（下列欄位除外）':'Visible (except the fields listed below)','第二列的欄位，負責婚姻服事的弟兄可以逐欄改成只給信託父老看。被推薦的一方永遠只看得到父老的姓名與電話。':'The responsible brothers may set any field in the second row to be seen only by the entrusted serving one. The recommended saint only ever sees the serving one’s name and phone number.',
'年齡':'Age','@年齡':'Age','外型（身高）':'Appearance (height)','學歷':'Education','工作':'Work','召會生活與受成全':'Church life and perfecting','向主的心願與奉獻':'Aspiration and consecration','成家的想法':'Thoughts on family life','興趣與專長':'Interests and skills',
// 父老
'適婚聖徒資料庫':'Saints database','姓名先隱藏，改顯示服事他的父老。看了合適的，直接聯絡那位父老，告訴他編號。':'Names are hidden; the serving one who cares for each saint is shown instead. If someone seems suitable, contact that serving one directly and give him the code.',
'不限年齡':'Any age','25 歲以下':'25 or younger','26 至 30 歲':'26 to 30','31 至 35 歲':'31 to 35','36 歲以上':'36 or older','我服事的':'In my care','看條件':'View','@搜尋條件，例：全時間訓練、研究所':'Search, e.g. 全時間訓練、研究所','@搜尋條件':'Search',
'聯絡窗口':'Contact','姓名、電話與健康資料不在這裏顯示。看了合適，請聯絡這位父老並告訴他編號。':'Name, phone number and health information are not shown here. If this saint seems suitable, contact this serving one and give him the code.','服事者備註':'Serving one’s notes','不公開，請洽他的父老':'Private; ask his or her serving one',
'填您為信託父老的聖徒。確認之後，他們的資料才會交到服事的父老們手中。':'Saints who named you as their serving one. Their profiles are passed to the serving ones only after you confirm.','看完整資料':'Full profile','看配對建議':'Suggestions','等您確認':'Awaiting your confirmation','確認是我服事的聖徒':'Confirm this saint is in my care','找不到這筆資料。':'Profile not found.',
// 版本紀錄
'分享連結時的預覽縮圖換成新版，寫上網址，在 LINE 裏被裁成方形也看得到標題。':'New link-preview image with the site address; the title stays visible when LINE crops it to a square.','網址改成 greatmystery.pages.dev，比較好記。':'New, easier address: greatmystery.pages.dev.','新增「隱私說明」頁：收集哪些資料、放在哪裏、誰看得到、怎麼刪除，都寫在這裏。':'New Privacy page: what is collected, where it is kept, who can see it and how to delete it.','可以用 LINE 或 Google 登入，填寫的資料會安全地存起來；可以安裝到手機主畫面；換上晨光風格的新畫面。':'Sign in with LINE or Google; your profile is stored safely; add the site to your home screen; a new dawn-light look.','設計預覽。':'Design preview.',
'可以上傳照片；照片、PDF、Word 可以自動辨識帶入欄位；新增英文介面；信息選讀放上《初信造就》婚姻、擇配、夫婦三篇的連結。':'Upload photos; fill in fields automatically from a photo, PDF or Word file; English interface; links to three messages on marriage under Messages.',
'信息選讀的《初信造就》第三十篇〈婚姻〉、第三十一篇〈擇配〉、第三十二篇〈夫婦〉轉成繁體，可以直接開啟閱讀；見證選集收錄「水深之處」六十一篇文字婚姻見證全文，並將九支 YouTube 夫婦專訪整理成文章，文末嵌入播放畫面，分成五類在站內閱讀。':'Messages 30 (Marriage), 31 (Choosing a Mate) and 32 (Husband and Wife) from Messages for Building Up New Believers are now in Traditional Chinese and can be read here. The testimonies now include the full text of sixty-one written marriage testimonies from LUKE 54 (水深之處), plus nine YouTube couple interviews edited into articles with the video embedded at the end, arranged in five categories.','見證選集分成四類，放上「水深之處」的婚姻見證：三十五篇文字見證的連結，和七支可以直接在這裏播放的夫婦專訪影片。':'Testimonies are now in four categories, with marriage testimonies from LUKE 54 (水深之處): links to thirty-five written testimonies and seven interviews with couples that play right here.','全部':'All','等候與禱告':'Waiting and praying','相遇與交往':'Meeting and courtship','成家以後':'After the wedding','影音見證':'Video testimonies','還沒遇見那一位的時候，怎樣把婚姻交給主。':'Committing marriage to the Lord before meeting that one.','主怎樣豫備那一位，又怎樣帶領兩個人走到一起。':'How the Lord prepared that one and led the two together.','結婚之後，在婚姻生活裏的學習。':'What they learned in married life after the wedding.','「水深之處」頻道的夫婦專訪，點縮圖就在這裏播放。':'Interviews with couples from the LUKE 54 (水深之處) channel. Tap a thumbnail to play it here.','這些見證出自福音網站「':'These testimonies come from the gospel website “','水深之處':'LUKE 54 (水深之處)','」和它的 YouTube 頻道。點篇名會另開分頁到原來的網頁閱讀；影片直接在這裏播放。':'” and its YouTube channel. Tapping a title opens the original page in a new tab (in Chinese); the videos play right here.','填表時每一欄旁邊，會照最新的設定標出這一欄開放給誰看；「配對方式與資料保護」也會列出只給信託父老看的欄位。':'Each field on the form now shows who can see it under the current settings, and “How matching works and data protection” lists the fields shown only to the entrusted serving one.','信息選讀放上「青年聖徒在婚姻與擇配上應有的認識」三篇，可以直接在網站裏閱讀。':'Three messages on marriage and choosing a spouse are now readable on the site under Messages.',
'青年聖徒在婚姻與擇配上應有的認識':'What young saints should know about marriage and choosing a spouse','（一）':'Part 1','（二）':'Part 2','（三）':'Part 3','開啟閱讀':'Read','這一篇暫時讀不到，請檢查網路後再試一次。':'This message cannot be loaded right now. Check your network and try again.',
'《初信造就》':'Messages for Building Up New Believers','倪柝聲':'Watchman Nee','開啟原文':'Open the original','第三十篇 婚姻':'Message 30: Marriage','第三十一篇 擇配':'Message 31: Choosing a Mate','第三十二篇 夫婦':'Message 32: Husband and Wife',
'從聖經看婚姻的由來與意義，也談到守童身、與信徒結婚、離婚與再婚等實際的問題。':'Marriage as seen in the Bible, its origin and meaning, with practical matters such as remaining single, marrying a believer, divorce and remarriage.',
'青年聖徒選擇配偶時該留意的幾方面：身體、家庭、年齡、性情、品格，以及是否同心奉獻給主。':'What young saints should consider in choosing a spouse: health, family, age, temperament, character, and a shared consecration to the Lord.',
'夫妻在主面前學習作丈夫、作妻子：彼此體恤、欣賞、赦免，不自私，讓神在家中居首位。':'Husband and wife learning their roles before the Lord: bearing with, appreciating and forgiving one another, without selfishness, with God first in the home.',
'這幾篇先放連結：點「開啟原文」會另開分頁，到原來的網頁閱讀（簡體字）。':'These are links for now: “Open the original” opens the source page in a new tab (Simplified Chinese).',
'這幾篇已轉成繁體，放在本站：點「開啟閱讀」就在這裏閱讀；點「開啟原文」會另開分頁，到原來的網頁（簡體字）。':'These three messages are now here in Traditional Chinese: tap “Read” to read them on this site. “Open the original” opens the source page (Simplified Chinese) in a new tab.',
'信息選讀的《初信造就》第三十篇〈婚姻〉、第三十一篇〈擇配〉、第三十二篇〈夫婦〉轉成繁體，放在本站，可以直接開啟閱讀。':'Messages 30 (Marriage), 31 (Choosing a Mate) and 32 (Husband and Wife) from Messages for Building Up New Believers are now on this site in Traditional Chinese and can be read here.',
// 提示與錯誤
'發生錯誤，請再試一次':'Something went wrong. Please try again.','發生錯誤':'Something went wrong','載入失敗':'Could not load','連線失敗，請檢查網路後再試一次':'Connection failed. Check your network and try again.','連線逾時，請檢查網路後再試一次':'The connection timed out. Check your network and try again.','改善載入速度、操作便利性與資料保護。':'Improved loading speed, usability, and data protection.',
'LINE 登入暫時無法使用，請改用 Google 或稍後再試。':'LINE sign-in is unavailable right now. Use Google or try again later.','沒有拿到 LINE 的登入資料，請再試一次。':'LINE did not return your sign-in. Please try again.',
'這個檔案讀不出來，請換一張照片。':'This file could not be read. Please choose another photo.','這張照片處理不了，請換一張。':'This photo could not be processed. Please choose another.','請選照片檔。':'Please choose a photo.','照片已存好。':'Photo saved.','已刪除這張照片。':'Photo deleted.','刪除這張照片':'Delete this photo','刪除後無法復原。確定要刪除嗎？':'This cannot be undone. Delete it?','確定刪除':'Delete','取消':'Cancel','@照片載入中':'Loading photo','@放大的照片':'Enlarged photo',
'辨識程式下載失敗，請檢查網路後再試一次。':'The recognition program could not be downloaded. Check your network and try again.','這個檔案讀不出來，請換一個檔案。':'This file could not be read. Please choose another file.','正在讀 Word 檔…':'Reading the Word file…','正在讀 PDF…':'Reading the PDF…',
'舊版 Word（.doc）讀不了，請另存成 .docx 或 PDF 再選一次。':'Old Word files (.doc) cannot be read. Save as .docx or PDF and choose it again.','這種檔案讀不了，請選照片、PDF、Word（.docx）或文字檔。':'This kind of file cannot be read. Choose a photo, a PDF, a Word (.docx) file or a text file.','沒有讀到文字。照片請拍正、拍清楚一點再試。':'No text was found. Take the photo straight and clear, then try again.',
'還沒有填寫任何資料。':'Nothing has been filled in yet.','已儲存。':'Saved.','已送出，等候父老確認。':'Submitted. Waiting for your serving one to confirm.','剛才的修改已自動儲存。':'Your changes were saved automatically.','沒有辨識到欄位。請確認文字裏有「姓名：」這類標題。':'No fields were recognized. Make sure the text has labels such as “姓名：”.',
'已記錄，這位不會再出現。':'Noted. This one will not appear again.','已確認，這位聖徒的資料會交給服事的父老們。':'Confirmed. This saint’s profile will be passed to the serving ones.','刪除後無法復原，父老們也不會再看到您的資料。確定要刪除嗎？':'This cannot be undone, and the serving ones will no longer see your profile. Delete it?','已刪除您的全部資料。':'All your information has been deleted.',
'讀取失敗，請再試一次。':'Could not read the file. Please try again.','照片沒有存成功，請再試一次。':'The photo was not saved. Please try again.','請重新登入':'Please sign in again','登入已過期，請重新登入':'Your sign-in has expired. Please sign in again.','找不到帳號，請重新登入':'Account not found. Please sign in again.',
'Google 登入驗證沒有通過，請再試一次':'Google sign-in could not be verified. Please try again.','LINE 登入已過期，請再登入一次':'LINE sign-in has expired. Please sign in again.','這個帳號已經在別的身分上使用，請先聯絡服事的弟兄處理':'This account is already in use under another identity. Please contact the serving brothers.','這個帳號沒有這項權限':'This account does not have permission for this.',
'照片格式不對或檔案太大，請重新選一張':'The photo format is wrong or the file is too large. Please choose another.','找不到這張照片':'Photo not found','找不到這筆資料':'Profile not found','這個帳號不能看這些照片':'This account cannot view these photos.','找不到您的資料':'Your profile was not found','只能確認自己服事的聖徒':'You can only confirm saints in your own care','只能填寫自己服事的聖徒':'You can only write notes for saints in your own care',
'用 Safari 開啟這個網站，點下方的「分享」，再選「加入主畫面」。':'Open this site in Safari, tap Share at the bottom, then choose “Add to Home Screen”.','點瀏覽器右上角的選單，選「安裝應用程式」或「加到主畫面」。':'Open the browser menu at the top right and choose “Install app” or “Add to Home screen”.','如果是在 LINE 裏開啟，請先點右上角選「以預設瀏覽器開啟」。':'If you opened this inside LINE, first tap the top right and choose “Open in default browser”.'
};
const T2={'弟兄':'Brother','姊妹':'Sister'},LOW={'弟兄':'brother','姊妹':'sister'};
const RX=[
[/^(全部|等候與禱告|相遇與交往|成家以後|婚姻修復與更新|影音見證) (\d+)$/,m=>(I18N.text(m[1])||m[1])+' '+m[2]],
[/^目前只給信託父老看的欄位：(.+)。$/,m=>'Fields currently shown only to the entrusted serving one: '+m[1].split('、').map(x=>I18N.text(x)||x).join(', ')+'.'],
[/^(.+?)(弟兄|姊妹)?，平安$/,m=>'Peace to you, '+(m[2]?T2[m[2]]+' ':'')+m[1]],
[/^必填完成 (\d+)%$/,m=>'Required fields '+m[1]+'% done'],
[/^適婚聖徒交通平台 v(.+?)（(.+)）$/,m=>'Marriage Fellowship v'+m[1]+' ('+m[2]+')'],
[/^登入成功，(.*)平安！$/,m=>'Signed in. Peace to you, '+m[1]+'!'],
[/^(LINE|Google) 已綁定$/,m=>m[1]+' linked'],[/^(LINE|Google) 未綁定$/,m=>m[1]+' not linked'],[/^綁定 (LINE|Google)$/,m=>'Link '+m[1]],
[/^第 (\d+) 步，共 (\d+) 步。必填已完成 (\d+)／(\d+)；有$/,m=>'Step '+m[1]+' of '+m[2]+'. Required fields filled: '+m[3]+'/'+m[4]+'. Fields marked'],
[/^已放 (\d+) 張，最多 (\d+) 張。照片選好就會存起來，不用再按儲存。$/,m=>m[1]+' of '+m[2]+' photos added. A photo is saved as soon as you choose it; there is no need to press Save.'],
[/^契合度 (\d+)$/,m=>'Match '+m[1]],[/^第 (\d+) 位$/,m=>'No. '+m[1]],[/^第 (\d+) 張照片$/,m=>'Photo '+m[1]],[/^放大第 (\d+) 張照片$/,m=>'Enlarge photo '+m[1]],
[/^目前(交通中|暫停)$/,m=>'Currently '+(m[1]==='暫停'?'paused':'in fellowship')],
[/^回(.+)$/,m=>D[m[1]]?'Back to '+D[m[1]]:null],
[/^符合 (\d+) 位（弟兄 (\d+)、姊妹 (\d+)）$/,m=>m[1]+' found ('+m[2]+' brothers, '+m[3]+' sisters)'],
[/^(\d+) 歲（(\d{4}) 年次）$/,m=>m[1]+' (born '+m[2]+')'],[/^（(\d{4}) 年次）$/,m=>'(born '+m[1]+')'],[/^(\d+) 歲$/,m=>m[1]+' yrs'],[/^(\d{4}) 年次$/,m=>'born '+m[1]],
[/^(\d+(?:\.\d+)?) 公分$/,m=>m[1]+' cm'],[/^(\d+(?:\.\d+)?) 公斤$/,m=>m[1]+' kg'],[/^(\d+) 大區$/,m=>'District '+m[1]],
[/^(.+?)(弟兄|姊妹) 服事的(弟兄|姊妹)$/,m=>'A '+LOW[m[3]]+' in the care of '+T2[m[2]]+' '+m[1]],[/^服事的(弟兄|姊妹)$/,m=>'A '+LOW[m[1]]+' in his care'],
[/^可配對的人數滿 (\d*) 位後開始推薦，目前 (\d+) 位。$/,m=>'Recommendations begin once there are '+m[1]+' people who can be matched; there are '+m[2]+' now.'],
[/^加綁 (LINE|Google)$/,m=>'Link '+m[1]],
[/^對方沒有的條件：(.*)$/,m=>'Not met by the other party: '+(tx(m[1])||m[1])],[/^對方要求、這位聖徒沒有的：(.*)$/,m=>'Asked by the other party but not met by this saint: '+(tx(m[1])||m[1])],
[/^還有 (\d+) 個必填欄位$/,m=>m[1]+' required fields left'],
[/^(.*)確認您是他服事的聖徒後，資料就會交到服事的父老們手中。可以先告訴他一聲。$/,m=>'Once '+(tx(m[1])||m[1])+' confirms that you are in his care, your profile will be passed to the serving ones. You may want to let him know.'],
[/^已帶入 (\d+) 個欄位，請逐步檢查後儲存。$/,m=>m[1]+' fields filled in. Check each step, then save.'],
[/^已辨識出 (\d+) 個字，放在上面的框裏。請看一下有沒有認錯，改好再按「辨識並帶入」。$/,m=>m[1]+' characters recognized and placed in the box above. Check for mistakes, correct them, then press “Recognize and fill in”.'],
[/^正在辨識文字… ?(\d+)%$/,m=>'Recognizing text… '+m[1]+'%'],[/^正在準備文字辨識（第一次要下載辨識資料，請稍候）…(?: (\d+)%)?$/,m=>'Preparing text recognition (the first time needs a download; please wait)…'+(m[1]?' '+m[1]+'%':'')],
[/^正在辨識第 (\d+) 頁，共 (\d+) 頁…$/,m=>'Recognizing page '+m[1]+' of '+m[2]+'…'],[/^正在讀第 (\d+) 頁，共 (\d+) 頁…$/,m=>'Reading page '+m[1]+' of '+m[2]+'…'],
[/^已儲存。還有 (\d+) 個必填欄位，已標成紅色。$/,m=>'Saved. '+m[1]+' required fields are still empty and are marked in red.'],[/^已儲存 (.+)$/,m=>'Saved '+m[1]],
[/^自動儲存失敗：(.*)$/,m=>'Auto-save failed: '+(tx(m[1])||m[1])],[/^狀態已改為「(.+)」$/,m=>'Status changed to “'+(D[m[1]]||m[1])+'”'],
[/^最多放 (\d+) 張照片，請先刪掉一張$/,m=>'You can add up to '+m[1]+' photos. Delete one first.'],
[/^系統發生錯誤：(.*)$/,m=>'System error: '+m[1]],[/^系統忙碌中，請稍後再試（(.*)）$/,m=>'The system is busy. Please try again later. ('+m[1]+')'],
[/^(.+?)……$/,m=>{const r=tx(m[1]);return r==null?null:r+'…'}],
[/^([\u3400-\u9fffA-Za-z·．]{1,8}?)(弟兄|姊妹)$/,m=>T2[m[2]]+' '+m[1]]
];
const CJK=/[\u3400-\u9fff]/;
function rx(s){for(let i=0;i<RX.length;i++){const m=RX[i][0].exec(s);if(m){const r=RX[i][1](m);if(r!=null)return r}}return null}
function tx(s){   // 一段字 → 英文；沒有對照就回傳 null
 if(!s)return null;if(Object.prototype.hasOwnProperty.call(D,s))return D[s];
 const r=rx(s);if(r!=null)return r;
 if(/[、 ]/.test(s)){   // 用頓號或空白串起來的選項
  const parts=s.split(/([、 ]+)/);let ok=true,hit=false;
  const out=parts.map((p,i)=>{if(i%2)return p.indexOf('、')>=0?', ':' · ';if(!p)return '';const t=Object.prototype.hasOwnProperty.call(D,p)?D[p]:rx(p);if(t==null){if(CJK.test(p))ok=false;return p}hit=true;return t});
  if(ok&&hit)return out.join('')}
 return null;
}
const ATTRS=['placeholder','aria-label','title','alt'];
let on=false,busy=false,obs=null;
function apply(root){
 if(!on||busy)return;busy=true;
 try{
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const list=[];
  while((n=w.nextNode()))list.push(n);
  list.forEach(n=>{const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||p.closest('[data-noi18n]'))return;
   const raw=n.nodeValue,t=raw.replace(/\s+/g,' ').trim();if(!t||!CJK.test(t))return;
   if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',t);   // 選單的值維持中文
   const e=tx(t);if(e==null)return;if(n.__zh===undefined)n.__zh=raw;
   n.nodeValue=(/^\s/.test(raw)?' ':'')+e+(/\s$/.test(raw)?' ':'')});
  (root.querySelectorAll?root:document.body).querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(el=>{if(el.closest('[data-noi18n]'))return;
   ATTRS.forEach(a=>{const v=el.getAttribute(a);if(!v||!CJK.test(v))return;const e=Object.prototype.hasOwnProperty.call(D,'@'+v)?D['@'+v]:tx(v);if(e==null)return;(el.__zhA=el.__zhA||{})[a]=v;el.setAttribute(a,e)})});
 }finally{if(obs)obs.takeRecords();busy=false}
}
function restore(){
 busy=true;
 try{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(n.__zh!==undefined){n.nodeValue=n.__zh;delete n.__zh}
  document.querySelectorAll('*').forEach(el=>{if(el.__zhA){for(const a in el.__zhA)el.setAttribute(a,el.__zhA[a]);delete el.__zhA}})}
 finally{if(obs)obs.takeRecords();busy=false}
}
function start(){on=true;if(!obs){obs=new MutationObserver(()=>apply(document.body));obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS})}apply(document.body)}
function stop(){on=false;restore()}
window.I18N={start:start,stop:stop,text:tx,apply:apply,dict:D};
})();
