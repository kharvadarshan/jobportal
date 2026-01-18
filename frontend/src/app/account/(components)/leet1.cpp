#include<iostream>
#include<cmath>
#include<vector>
#include <climits>
using namespace std;



 int maxCapacity(vector<int>& costs, vector<int>& capacity, int budget) {
        int maxCap = INT_MIN;
        int maxCap1 = INT_MIN;
        for(int i=0;i<costs.size();i++)
        {
             if(costs[i] < budget)
             {
                 maxCap1 = max(maxCap1,capacity[i]);
             }
        }
        
        for(int i=0;i<costs.size();i++)
            {
                for(int j=0; j<costs.size();j++)
                    {
                        if(costs[i] + costs[j] < budget)
                        {
                            maxCap = max(maxCap,capacity[i]+capacity[j]);
                        }
                    }
            }

        return max(maxCap,maxCap1);
}


int main(){
    vector<int> costs = {3,5,7,4};
    vector<int> capacity = {2,4,3,6};
    int budget=7;

    cout<<maxCapacity(costs,capacity,budget);
    return 0;
}




// int vowelConsonantScore(string s) {
//         int v=0;
//         int c=0;

//         for(int i=0;i<s.length();i++)
//         {    
//             if( s[i] == ' ' | s[i] == '1' | s[i] == '2' | s[i] == '3' 
//                | s[i] == '4' | s[i] == '5' | s[i] == '6' | s[i] == '7' 
//                | s[i] == '8' | s[i] == '9' | s[i] == '0' )
//             {
//                 continue;
//             }
//             else if( s[i] == 'a' |  s[i] == 'e' |  s[i] == 'i'|  s[i] == 'o' |  s[i] == 'u')
//             {
//                  v++;
//             }else
//             {
//                  c++;
//             }
//         }

//         if(c>0)
//         {
//             return floor(v/c);
//         }
//         return 0;
//     }

//     int main()
//     {
//         cout<<vowelConsonantScore("cooear");
//         return 0;
//     }